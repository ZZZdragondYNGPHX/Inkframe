import { isServerImagePath } from '../st/files';
import type { STMessage } from '../st/types';
import { createCharacterIndex, findCharacterInIndex } from './charExpand';
import { alignVoiceSegments, resolveAnchorInCleanedText } from './floorLayout';
import { isGalIllustrationProfile } from './galPlan';
import { isMultiPanelDraft } from './promptAssemble';
import { cleanMessageText } from './textCleaner';
import type { CharacterCard, GalBeatPlan, GalScenePlan, LlmPromptPreset, ModelProfile, SentenceAnnotation, SpeechSegment,
  TextCleaningConfig, VoiceScript } from './types';
import { buildRuleVoiceScript, computeVoiceSourceHash } from './voiceScript';

export interface GalResolvedBeat {
  id: string;
  title?: string;
  summary?: string;
  index: number;
  annotationId: string;
  candidateId: string | null;
  imagePath: string | null;
  imageWidth?: number;
  imageHeight?: number;
  quote: string;
  startOffset: number;
  endOffset: number;
  firstSegmentIndex: number;
  lastSegmentIndex: number;
  drifted: boolean;
}

export interface GalLine {
  index: number;
  segment: SpeechSegment;
  speakerLabel: string;
  characterCard?: CharacterCard;
  beatIndex: number;
  beatId: string | null;
  isBeatStart: boolean;
}

export interface GalTimelineIssue {
  kind: 'orphaned_annotation' | 'drifted_annotation' | 'same_segment_collision' | 'missing_image';
  annotationId: string;
  message: string;
}

export interface GalFloorTimeline {
  sourceHash: string;
  cleanedText: string;
  isPreviewScript: boolean;
  isScriptStale: boolean;
  script: VoiceScript;
  lines: GalLine[];
  beats: GalResolvedBeat[];
  issues: GalTimelineIssue[];
}

export interface GalTimelineInput {
  message: STMessage;
  textCleaning?: Partial<TextCleaningConfig>;
  characters?: CharacterCard[];
  annotations?: readonly SentenceAnnotation[];
  voiceScript?: VoiceScript | null;
  galPlan?: GalScenePlan | null;
  profiles?: readonly ModelProfile[];
  llmPresets?: readonly LlmPromptPreset[];
}

export function isGalScenePlan(plan?: GalScenePlan | null): plan is GalScenePlan {
  const text = (value: unknown) => typeof value === 'string' && !!value.trim();
  const ids = new Set<string>();
  return plan?.version === 1 && text(plan.sourceHash) && Array.isArray(plan.beats) && plan.beats.every(beat => {
    if (!beat || !text(beat.id) || ids.has(beat.id) || !text(beat.annotationId) ||
      (beat.title !== undefined && typeof beat.title !== 'string') ||
      (beat.summary !== undefined && typeof beat.summary !== 'string') ||
      (beat.candidateId !== undefined && !text(beat.candidateId))) return false;
    ids.add(beat.id);
    const anchor = beat.startAnchor;
    return !!anchor && text(anchor.exact) && typeof anchor.prefix === 'string' && typeof anchor.suffix === 'string' &&
      Number.isSafeInteger(anchor.occurrenceIndex) && anchor.occurrenceIndex >= 0 &&
      Number.isSafeInteger(anchor.paragraphIndex) && anchor.paragraphIndex >= 0 &&
      (anchor.semanticUnits === undefined || (Array.isArray(anchor.semanticUnits) &&
        anchor.semanticUnits.every(unit => unit && text(unit.text) && Number.isFinite(unit.weight) &&
          (unit.aliases === undefined || (Array.isArray(unit.aliases) && unit.aliases.every(alias => typeof alias === 'string'))))));
  });
}

export function isGalIllustration(ann: SentenceAnnotation, profiles?: readonly ModelProfile[], presets?: readonly LlmPromptPreset[]) {
  const profile = profiles?.find(item => item.id === ann.draft.profileId);
  return !ann.manuallyHidden && !ann.comicPageId && ann.draft.mode !== 'comic' &&
    (!profile || isGalIllustrationProfile(profile, presets)) && !isMultiPanelDraft(ann.draft);
}

export function buildGalTimeline(input: GalTimelineInput): GalFloorTimeline {
  const { message, textCleaning, characters = [], voiceScript, annotations = [], galPlan } = input;
  const sourceHash = computeVoiceSourceHash(message, textCleaning);
  const { cleanedText, sourceOffsets } = cleanMessageText(message.mes, textCleaning);
  const stored = voiceScript?.sourceHash === sourceHash && voiceScript.segments.length ? voiceScript : undefined;
  const cast = createCharacterIndex(characters);
  const script = stored ?? buildRuleVoiceScript({ text: cleanedText, sourceHash, characters, preview: true,
    defaultSpeaker: message.name?.trim() || '角色' }, cast);
  const lines: GalLine[] = [];
  for (const segment of alignVoiceSegments(script, cleanedText)) {
    if (!segment.spokenText.trim()) continue;
    const narrator = segment.kind === 'narration' || segment.speaker === 'narrator';
    const characterCard = narrator ? undefined : findCharacterInIndex(cast, segment.speaker, segment.characterId);
    lines.push({ index: lines.length, segment, characterCard,
      speakerLabel: narrator ? '旁白' : characterCard?.name || segment.speaker.trim() || message.name?.trim() || '角色',
      beatIndex: -1, beatId: null, isBeatStart: false });
  }

  const issues: GalTimelineIssue[] = [], beats: GalResolvedBeat[] = [];
  const byId = new Map(annotations.map(ann => [ann.id, ann]));
  const plan = isGalScenePlan(galPlan) && galPlan.sourceHash === sourceHash && galPlan.beats.length ? galPlan : null;
  const sources: GalBeatPlan[] = plan?.beats ?? annotations.map(ann => ({
    id: ann.id, annotationId: ann.id, startAnchor: ann.anchor,
  }));
  const resolved: GalResolvedBeat[] = [];
  for (const { id, annotationId, startAnchor, candidateId, title, summary } of sources) {
    if (!lines.length) break;
    const ann = byId.get(annotationId);
    const eligible = ann && isGalIllustration(ann, input.profiles, input.llmPresets);
    const candidate = eligible && ann.candidates.find(item => item.id === (candidateId ?? ann.selectedCandidateId));
    const image = candidate && isServerImagePath(candidate.path) ? candidate : undefined;
    if (!image) {
      issues.push({ kind: 'missing_image', annotationId, message: '缺少可用的候选图片' });
      if (!plan) continue;
    }
    const range = resolveAnchorInCleanedText(cleanedText, message.mes, sourceOffsets, startAnchor, characters);
    if (!range) {
      issues.push({ kind: 'orphaned_annotation', annotationId, message: '在当前正文中找不到分幕锚点' });
      continue;
    }
    const { startOffset, endOffset, driftInfo } = range;
    if (driftInfo) issues.push({ kind: 'drifted_annotation', annotationId, message: '分幕锚点对应的正文已变化' });
    const first = lines.find(line => (line.segment.endOffset ?? -1) > startOffset)
      ?? lines.slice().reverse().find(line => (line.segment.endOffset ?? Infinity) <= startOffset) ?? lines[0]!;
    resolved.push({ id, title, summary, annotationId, index: -1, candidateId: image?.id ?? null, imagePath: image?.path ?? null,
      imageWidth: image?.width, imageHeight: image?.height, quote: cleanedText.slice(startOffset, endOffset),
      startOffset, endOffset, drifted: !!driftInfo, firstSegmentIndex: first.index, lastSegmentIndex: lines.length - 1 });
  }

  // Stable sort retains plan order when multiple anchors begin at the same character.
  resolved.sort((a, b) => a.firstSegmentIndex - b.firstSegmentIndex || a.startOffset - b.startOffset);
  for (const beat of resolved) {
    const previous = beats.at(-1);
    if (previous && beat.firstSegmentIndex <= previous.firstSegmentIndex) {
      issues.push({ kind: 'same_segment_collision', annotationId: beat.annotationId, message: '多个分幕落在同一句，后续画面需顺延' });
      beat.firstSegmentIndex = previous.firstSegmentIndex + 1;
      if (beat.firstSegmentIndex >= lines.length) continue;
    }
    if (previous) previous.lastSegmentIndex = beat.firstSegmentIndex - 1;
    beat.index = beats.length;
    beats.push(beat);
  }
  for (const beat of beats) {
    for (let i = beat.firstSegmentIndex; i <= beat.lastSegmentIndex; i++) {
      Object.assign(lines[i]!, { beatIndex: beat.index, beatId: beat.id, isBeatStart: i === beat.firstSegmentIndex });
    }
  }
  return { sourceHash, cleanedText, script, lines, beats, issues, isPreviewScript: !stored,
    isScriptStale: !!voiceScript && voiceScript.sourceHash !== sourceHash };
}

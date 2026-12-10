import { ReactNode } from 'react';
import { DiaryMediaItem } from '../data/diaryData';
import {
  EditorialImage,
  EditorialPhotoSequence,
  EditorialVideo,
  FloatPhase,
} from './MediaElements';

export type MediaSlot = DiaryMediaItem | DiaryMediaItem[];

function renderPhotoOrSequence(
  media: MediaSlot,
  accentColor: string,
  options: {
    glowRgb?: string;
    floatPhase?: FloatPhase;
    frameAspectRatio?: string;
    maxHeightClass?: string;
    intervalMs?: number;
  } = {},
) {
  if (Array.isArray(media)) {
    if (media.length === 0) return null;
    if (media.length === 1) {
      return (
        <EditorialImage
          item={media[0]}
          accentColor={accentColor}
          glowRgb={options.glowRgb}
          floatPhase={options.floatPhase}
          frameAspectRatio={options.frameAspectRatio}
          maxHeightClass={options.maxHeightClass}
        />
      );
    }
    return (
      <EditorialPhotoSequence
        items={media}
        accentColor={accentColor}
        glowRgb={options.glowRgb}
        floatPhase={options.floatPhase}
        frameAspectRatio={options.frameAspectRatio}
        maxHeightClass={options.maxHeightClass}
        intervalMs={options.intervalMs}
      />
    );
  }
  return (
    <EditorialImage
      item={media}
      accentColor={accentColor}
      glowRgb={options.glowRgb}
      floatPhase={options.floatPhase}
      frameAspectRatio={options.frameAspectRatio}
      maxHeightClass={options.maxHeightClass}
    />
  );
}

function firstMediaItem(media: MediaSlot): DiaryMediaItem | undefined {
  return Array.isArray(media) ? media[0] : media;
}

/**
 * Reusable Swiss 12-column editorial compositions (A–G) for EM PROCESSO.
 * Enforces symmetry, consistent horizontal alignment, generous negative space,
 * bounded floating motion on media surfaces, and strict preservation of proportions.
 */

interface CompositionHeroPhotoProps {
  item: MediaSlot;
  accentColor: string;
  glowRgb?: string;
  maxWidthClass?: string;
}

/**
 * COMPOSIÇÃO A — FOTOGRAFIA PRINCIPAL (ou Sequência Principal)
 * Single large centered photograph or calm crossfade sequence with generous negative space.
 */
export function CompositionHeroPhoto({
  item,
  accentColor,
  glowRgb,
  maxWidthClass = 'max-w-[960px]',
}: CompositionHeroPhotoProps) {
  return (
    <div
      data-composition="A-hero-photo"
      className={`mx-auto w-full py-2 ${maxWidthClass}`}
    >
      {renderPhotoOrSequence(item, accentColor, {
        glowRgb,
        floatPhase: 0,
        maxHeightClass: 'max-h-[74vh]',
      })}
    </div>
  );
}

interface CompositionDiptychProps {
  left: MediaSlot;
  right: MediaSlot;
  accentColor: string;
  glowRgb?: string;
  /** Shared compatible aspect ratio so both photographs align cleanly top and bottom */
  sharedAspectRatio?: string;
}

/**
 * COMPOSIÇÃO B — DÍPTICO
 * Two visually distinct photographs or photo sequences aligned symmetrically on top and bottom axes.
 */
export function CompositionDiptych({
  left,
  right,
  accentColor,
  glowRgb,
  sharedAspectRatio,
}: CompositionDiptychProps) {
  const lItem = firstMediaItem(left);
  const rItem = firstMediaItem(right);
  const ratio =
    sharedAspectRatio ??
    (lItem && rItem && lItem.width >= lItem.height && rItem.width >= rItem.height
      ? '4 / 3'
      : '3 / 4');

  return (
    <div
      data-composition="B-diptych"
      className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:gap-12"
    >
      {renderPhotoOrSequence(left, accentColor, {
        glowRgb,
        floatPhase: 0,
        frameAspectRatio: ratio,
        maxHeightClass: '',
        intervalMs: 6500,
      })}
      {renderPhotoOrSequence(right, accentColor, {
        glowRgb,
        floatPhase: 1,
        frameAspectRatio: ratio,
        maxHeightClass: '',
        intervalMs: 7400,
      })}
    </div>
  );
}

interface CompositionHierarchicalProps {
  primary: MediaSlot;
  secondaryLeft: MediaSlot;
  secondaryRight: MediaSlot;
  accentColor: string;
  glowRgb?: string;
}

/**
 * COMPOSIÇÃO C — COMPOSIÇÃO HIERÁRQUICA
 * One wide primary photograph/sequence across full composition width followed by two symmetrically
 * aligned complementary photographs/sequences below, maintaining exact outer edges with zero pillarbox gaps.
 */
export function CompositionHierarchical({
  primary,
  secondaryLeft,
  secondaryRight,
  accentColor,
  glowRgb,
}: CompositionHierarchicalProps) {
  return (
    <div
      data-composition="C-hierarchical"
      className="mx-auto w-full max-w-[960px] space-y-10 lg:space-y-12"
    >
      {renderPhotoOrSequence(primary, accentColor, {
        glowRgb,
        floatPhase: 2,
        frameAspectRatio: '4 / 3',
        maxHeightClass: '',
        intervalMs: 6200,
      })}
      <CompositionDiptych
        left={secondaryLeft}
        right={secondaryRight}
        accentColor={accentColor}
        glowRgb={glowRgb}
        sharedAspectRatio="3 / 4"
      />
    </div>
  );
}

interface CompositionTextAndImageProps {
  item: MediaSlot;
  accentColor: string;
  glowRgb?: string;
  children: ReactNode;
  imageSide?: 'right' | 'left';
  maxImageHeightClass?: string;
}

/**
 * COMPOSIÇÃO D — TEXTO E IMAGEM
 * Balanced 12-column grid pairing academic reading prose with one curated photograph or sequence
 * strictly top-aligned on the same horizontal axis.
 */
export function CompositionTextAndImage({
  item,
  accentColor,
  glowRgb,
  children,
  imageSide = 'right',
  maxImageHeightClass = 'max-h-[70vh]',
}: CompositionTextAndImageProps) {
  const first = firstMediaItem(item);
  const isPortrait = first ? first.height > first.width : false;
  const textSpan = isPortrait ? 'lg:col-span-7' : 'lg:col-span-6';
  const mediaSpan = isPortrait ? 'lg:col-span-5' : 'lg:col-span-6';

  return (
    <div
      data-composition="D-text-and-image"
      className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14"
    >
      <div
        className={`${textSpan} ${
          imageSide === 'left' ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <div className="max-w-[62ch]">{children}</div>
      </div>

      <div
        className={`${mediaSpan} ${
          imageSide === 'left' ? 'lg:order-1' : 'lg:order-2'
        }`}
      >
        {renderPhotoOrSequence(item, accentColor, {
          glowRgb,
          floatPhase: 0,
          maxHeightClass: maxImageHeightClass,
          frameAspectRatio: Array.isArray(item) && item.length > 1
            ? isPortrait
              ? '3 / 4'
              : '4 / 3'
            : undefined,
        })}
      </div>
    </div>
  );
}

interface CompositionCinemaVideoProps {
  item: DiaryMediaItem;
  accentColor: string;
  glowRgb?: string;
  featured?: boolean;
  contextTitle?: string;
  contextEyebrow?: string;
  children?: ReactNode;
}

/**
 * COMPOSIÇÃO E — VÍDEO CINEMATOGRÁFICO
 * Centered video respecting original aspect ratio accompanied by contextual academic prose.
 * When `featured` is true (e.g. AlibiJá Prototype Demonstration), renders as a flagship exhibition plate.
 */
export function CompositionCinemaVideo({
  item,
  accentColor,
  glowRgb,
  featured = false,
  contextTitle,
  contextEyebrow,
  children,
}: CompositionCinemaVideoProps) {
  const isPortraitVideo = item.height > item.width;

  if (featured && isPortraitVideo && children) {
    return (
      <div
        data-composition="E-cinema-video-featured"
        className="grid grid-cols-1 items-start gap-12 border border-[#242424] bg-[#0F0F0F]/85 p-6 sm:p-10 lg:grid-cols-12 lg:gap-14 lg:p-12"
      >
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-[380px] lg:max-w-none">
            <EditorialVideo
              item={item}
              accentColor={accentColor}
              glowRgb={glowRgb}
              floatPhase={0}
              featured
              maxHeightClass="max-h-[68vh]"
            />
          </div>
        </div>
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7 lg:pt-2">
          {contextEyebrow && (
            <p
              className="font-mono-tech text-[10.5px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accentColor }}
            >
              {contextEyebrow}
            </p>
          )}
          {contextTitle && (
            <h2 className="font-brand text-[28px] leading-[1.14] font-bold tracking-[-0.015em] text-[#F7F7F7] [text-wrap:balance] md:text-[36px]">
              {contextTitle}
            </h2>
          )}
          <div className="max-w-[60ch] space-y-5">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div data-composition="E-cinema-video" className="mx-auto w-full max-w-[920px] space-y-8">
      {(contextEyebrow || contextTitle) && (
        <div className="mx-auto max-w-[66ch] space-y-2.5 text-center">
          {contextEyebrow && (
            <p
              className="font-mono-tech text-[10px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accentColor }}
            >
              {contextEyebrow}
            </p>
          )}
          {contextTitle && (
            <h2 className="font-brand text-[24px] leading-[1.18] font-bold tracking-[-0.015em] text-[#F5F5F5] [text-wrap:balance] md:text-[30px]">
              {contextTitle}
            </h2>
          )}
        </div>
      )}

      <div className={`mx-auto ${isPortraitVideo ? 'max-w-[420px]' : 'w-full'}`}>
        <EditorialVideo
          item={item}
          accentColor={accentColor}
          glowRgb={glowRgb}
          floatPhase={1}
          featured={featured}
          maxHeightClass="max-h-[68vh]"
        />
      </div>

      {children && (
        <div className="mx-auto max-w-[66ch] pt-2">{children}</div>
      )}
    </div>
  );
}

interface CompositionPhotoAndVideoProps {
  photo: MediaSlot;
  video: DiaryMediaItem;
  accentColor: string;
  glowRgb?: string;
  eyebrow?: string;
  title?: string;
  /** Shared balanced proportion so left photo/sequence and right looping video sit in strict visual symmetry */
  sharedAspectRatio?: string;
}

/**
 * COMPOSIÇÃO G — EQUILÍBRIO FOTOGRAFIA + VÍDEO (2 COLUNAS CENTRADAS)
 * Symmetrical exhibition pairing:
 * - Left: Curated photograph or calm crossfade sequence of photographs.
 * - Right: Looping video of matching visual scale and proportion (zero unnecessary black sidebars).
 * - Both float gently in opposite sinusoidal phases inside their reserved padded containers.
 */
export function CompositionPhotoAndVideo({
  photo,
  video,
  accentColor,
  glowRgb,
  eyebrow,
  title,
  sharedAspectRatio,
}: CompositionPhotoAndVideoProps) {
  const isPortraitVideo = video.height > video.width;
  const ratio = sharedAspectRatio ?? (isPortraitVideo ? '3 / 4' : '4 / 3');

  return (
    <div
      data-composition="G-photo-and-video"
      className="mx-auto w-full max-w-[1040px] space-y-8"
    >
      {(eyebrow || title) && (
        <div className="mx-auto max-w-[64ch] space-y-2 text-center">
          {eyebrow && (
            <p
              className="font-mono-tech text-[10px] font-medium tracking-[0.2em] uppercase"
              style={{ color: accentColor }}
            >
              {eyebrow}
            </p>
          )}
          {title && (
            <h3 className="font-brand text-[22px] leading-[1.2] font-bold tracking-[-0.015em] text-[#F5F5F5] [text-wrap:balance] md:text-[26px]">
              {title}
            </h3>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2 lg:gap-14">
        {renderPhotoOrSequence(photo, accentColor, {
          glowRgb,
          floatPhase: 0,
          frameAspectRatio: ratio,
          maxHeightClass: '',
          intervalMs: 6500,
        })}

        <EditorialVideo
          item={video}
          accentColor={accentColor}
          glowRgb={glowRgb}
          floatPhase={1}
          frameAspectRatio={ratio}
          maxHeightClass=""
        />
      </div>
    </div>
  );
}

interface CompositionTypographicProps {
  children: ReactNode;
  centered?: boolean;
}

/**
 * COMPOSIÇÃO F — CAPÍTULO TIPOGRÁFICO
 * Disciplined Swiss typographic reading block prioritizing academic clarity and rhythm.
 */
export function CompositionTypographic({
  children,
  centered = false,
}: CompositionTypographicProps) {
  return (
    <div
      data-composition="F-typographic"
      className={centered ? 'mx-auto max-w-[780px]' : 'w-full'}
    >
      {children}
    </div>
  );
}

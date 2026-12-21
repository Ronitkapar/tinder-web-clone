"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Loader2,
  MapPin,
  Music,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { Profile, ProfilePhoto, ProfilePrompt } from "@/types";
import {
  INTEREST_OPTIONS,
  LIFESTYLE_OPTIONS,
  PROMPT_OPTIONS,
} from "@/lib/constants";
import { cn, formatHeightCm } from "@/lib/utils";
import { VerifiedBadge } from "@/components/shell/VerifiedBadge";

interface EditProfileViewProps {
  profile: Profile;
  workMode?: boolean;
  onSaveProfile: (updates: Partial<Profile>) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<void>;
  onDeletePhoto: (photoId: string) => Promise<void>;
  onReorderPhotos: (orderedIds: string[]) => Promise<void>;
  onBack?: () => void;
}

export function EditProfileView({
  profile,
  workMode = false,
  onSaveProfile,
  onUploadPhoto,
  onDeletePhoto,
  onReorderPhotos,
  onBack,
}: EditProfileViewProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [bio, setBio] = useState(profile.bio ?? "");
  const [jobTitle, setJobTitle] = useState(profile.job_title ?? "");
  const [company, setCompany] = useState(profile.company ?? "");
  const [school, setSchool] = useState(profile.school ?? "");
  const [city, setCity] = useState(profile.city ?? "");
  const [heightCm, setHeightCm] = useState<string>(
    profile.height_cm ? String(profile.height_cm) : ""
  );
  const [zodiac, setZodiac] = useState(profile.zodiac ?? "");
  const [drinking, setDrinking] = useState(profile.drinking ?? "");
  const [smoking, setSmoking] = useState(profile.smoking ?? "");
  const [workout, setWorkout] = useState(profile.workout ?? "");
  const [lookingFor, setLookingFor] = useState(profile.looking_for ?? "");
  const [anthemTitle, setAnthemTitle] = useState(profile.anthem_title ?? "");
  const [anthemArtist, setAnthemArtist] = useState(profile.anthem_artist ?? "");
  const [anthemCoverUrl, setAnthemCoverUrl] = useState(
    profile.anthem_cover_url ?? ""
  );
  const [interests, setInterests] = useState<string[]>(profile.interests ?? []);
  const [prompts, setPrompts] = useState<ProfilePrompt[]>(
    profile.prompts ?? []
  );

  const sortedPhotos: ProfilePhoto[] = [...(profile.photos ?? [])].sort(
    (a, b) => a.position - b.position
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveProfile({
        bio: bio.trim(),
        job_title: jobTitle.trim() || null,
        company: company.trim() || null,
        school: school.trim() || null,
        city: city.trim() || null,
        height_cm: heightCm ? Number(heightCm) || null : null,
        zodiac: zodiac || null,
        drinking: drinking || null,
        smoking: smoking || null,
        workout: workout || null,
        looking_for: lookingFor || null,
        anthem_title: anthemTitle.trim() || null,
        anthem_artist: anthemArtist.trim() || null,
        anthem_cover_url: anthemCoverUrl.trim() || null,
        interests,
        prompts: prompts.filter((p) => p.question.trim() && p.answer.trim()),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFilePick = async (file?: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      await onUploadPhoto(file);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const movePhoto = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sortedPhotos.length) return;
    const next = [...sortedPhotos];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    await onReorderPhotos(next.map((p) => p.id));
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) => {
      if (prev.includes(item)) return prev.filter((i) => i !== item);
      if (prev.length >= 10) return prev;
      return [...prev, item];
    });
  };

  const addPrompt = () => {
    if (prompts.length >= 3) return;
    const unused =
      PROMPT_OPTIONS.find((q) => !prompts.some((p) => p.question === q)) ??
      PROMPT_OPTIONS[0];
    setPrompts((prev) => [...prev, { question: unused, answer: "" }]);
  };

  const updatePrompt = (idx: number, patch: Partial<ProfilePrompt>) => {
    setPrompts((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const removePrompt = (idx: number) => {
    setPrompts((prev) => prev.filter((_, i) => i !== idx));
  };

  const activePreviewPhoto =
    sortedPhotos[previewPhotoIndex]?.url ?? sortedPhotos[0]?.url ?? null;

  return (
    <div className="h-full overflow-y-auto tinder-scroll px-4 sm:px-8 py-6">
      <div className="max-w-[680px] mx-auto space-y-6 pb-16">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center bg-card border border-line text-ink hover:bg-hover cursor-pointer"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>
            )}
            <h1 className="text-[24px] font-extrabold tracking-[-0.025em] text-ink">
              Edit profile
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Edit / Preview segmented switch */}
            <div className="p-1 rounded-full bg-card border border-line flex items-center">
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-150 cursor-pointer",
                  mode === "edit"
                    ? "bg-tinder-gradient text-white"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewPhotoIndex(0);
                  setMode("preview");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-bold transition-colors duration-150 cursor-pointer",
                  mode === "preview"
                    ? "bg-tinder-gradient text-white"
                    : "text-ink-muted hover:text-ink"
                )}
              >
                <Eye className="w-3.5 h-3.5" />
                Preview
              </button>
            </div>

            {mode === "edit" && (
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-tinder-gradient text-white text-[14px] font-bold hover:brightness-105 disabled:opacity-65 transition-[filter,opacity] duration-150 cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Save
              </button>
            )}
          </div>
        </div>

        {mode === "preview" ? (
          <div className="flex justify-center py-2">
            <div className="w-full max-w-[390px] rounded-[16px] overflow-hidden bg-card shadow-card border border-line">
              <div className="relative aspect-[3/4] bg-subtle">
                {activePreviewPhoto ? (
                  <img
                    src={activePreviewPhoto}
                    alt={profile.display_name}
                    data-profile-photo="true"
                    className={cn(
                      "w-full h-full object-cover",
                      workMode && "blur-[20px] grayscale"
                    )}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-tinder-gradient text-white text-5xl font-extrabold">
                    {profile.display_name.charAt(0)}
                  </div>
                )}

                {/* Segmented photo progress bars */}
                {sortedPhotos.length > 1 && (
                  <div className="absolute top-3 inset-x-3 flex gap-1">
                    {sortedPhotos.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        aria-label={`View photo ${idx + 1}`}
                        onClick={() => setPreviewPhotoIndex(idx)}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors duration-150 cursor-pointer",
                          idx === previewPhotoIndex
                            ? "bg-white"
                            : "bg-white/40 hover:bg-white/65"
                        )}
                      />
                    ))}
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />

                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[28px] font-extrabold tracking-[-0.025em] leading-none">
                      {profile.display_name.split(" ")[0]}
                    </h2>
                    <span className="text-[24px] font-normal tabular-nums leading-none opacity-95">
                      {profile.age}
                    </span>
                    {profile.verified && <VerifiedBadge className="w-5 h-5" />}
                  </div>

                  {city && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-[14px] text-white/85">
                      <MapPin className="w-3.5 h-3.5" />
                      {city}
                    </p>
                  )}

                  {bio && (
                    <p className="mt-2.5 text-[14px] text-white/90 line-clamp-3 leading-relaxed">
                      {bio}
                    </p>
                  )}

                  {interests.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {interests.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-white/18 backdrop-blur-sm text-[12px] font-semibold"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-4">
                {lookingFor && (
                  <div>
                    <p className="text-[12px] font-semibold text-ink-muted">
                      Looking for
                    </p>
                    <p className="text-[15px] font-bold text-ink mt-0.5">
                      {lookingFor}
                    </p>
                  </div>
                )}

                {(jobTitle || school || heightCm || zodiac) && (
                  <div className="text-[14px] text-ink-secondary space-y-1">
                    {jobTitle && (
                      <p>
                        {jobTitle}
                        {company ? ` at ${company}` : ""}
                      </p>
                    )}
                    {school && <p>{school}</p>}
                    {(heightCm || zodiac) && (
                      <p className="text-ink-muted">
                        {[
                          heightCm ? formatHeightCm(Number(heightCm)) : null,
                          zodiac,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                )}

                {prompts.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-line">
                    {prompts.map((p, i) => (
                      <div key={i} className="rounded-xl bg-subtle p-3.5">
                        <p className="text-[12px] font-semibold text-ink-muted">
                          {p.question}
                        </p>
                        <p className="text-[15px] font-semibold text-ink mt-1">
                          {p.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {anthemTitle && (
                  <div className="flex items-center gap-3 pt-2 border-t border-line">
                    <div className="w-10 h-10 rounded-lg bg-[#1DB954]/15 text-[#1DB954] flex items-center justify-center shrink-0">
                      <Music className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-ink truncate">
                        {anthemTitle}
                      </p>
                      <p className="text-[12px] text-ink-muted truncate">
                        {anthemArtist || "My anthem"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 6-slot Photo Grid */}
            <section className="rounded-2xl bg-card border border-line p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-[16px] font-bold text-ink">Photos</h2>
                  <p className="text-[13px] text-ink-muted">
                    Add up to 6 photos. Your first photo is your main card image.
                  </p>
                </div>
                <span className="text-[13px] font-semibold text-ink-muted tabular-nums">
                  {sortedPhotos.length}/6
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, slotIdx) => {
                  const photo = sortedPhotos[slotIdx];
                  if (photo) {
                    return (
                      <div
                        key={photo.id}
                        className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-subtle border border-line"
                      >
                        <img
                          src={photo.url}
                          alt={`Profile photo ${slotIdx + 1}`}
                          data-profile-photo="true"
                          className={cn(
                            "w-full h-full object-cover",
                            workMode && "blur-[18px] grayscale"
                          )}
                        />
                        {slotIdx === 0 && (
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 text-white text-[11px] font-bold">
                            <Star className="w-3 h-3 fill-[#F5C518] text-[#F5C518]" />
                            Main
                          </span>
                        )}

                        <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 via-black/35 to-transparent flex items-center justify-between gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => movePhoto(slotIdx, -1)}
                              disabled={slotIdx === 0}
                              aria-label="Move photo left"
                              className="w-7 h-7 rounded-full bg-white/90 text-[#21262E] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => movePhoto(slotIdx, 1)}
                              disabled={slotIdx === sortedPhotos.length - 1}
                              aria-label="Move photo right"
                              className="w-7 h-7 rounded-full bg-white/90 text-[#21262E] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeletePhoto(photo.id)}
                            disabled={sortedPhotos.length <= 1}
                            aria-label="Delete photo"
                            className="w-7 h-7 rounded-full bg-nope text-white flex items-center justify-center disabled:opacity-35 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`empty-${slotIdx}`}
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Upload photo"
                      className="aspect-[3/4] rounded-xl border-2 border-dashed border-line-strong bg-subtle hover:border-tinder-pink hover:bg-hover flex flex-col items-center justify-center gap-1.5 text-ink-muted hover:text-tinder-pink transition-colors duration-150 cursor-pointer disabled:opacity-50"
                    >
                      {uploading && slotIdx === sortedPhotos.length ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <>
                          <div className="w-9 h-9 rounded-full bg-tinder-gradient text-white flex items-center justify-center shadow-sm">
                            <Plus className="w-5 h-5" />
                          </div>
                          <span className="text-[12px] font-semibold">Add</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
            </section>

            {/* About Me */}
            <section className="rounded-2xl bg-card border border-line p-5 space-y-4">
              <h2 className="text-[16px] font-bold text-ink">About me</h2>
              <div>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value.slice(0, 500))}
                  rows={4}
                  placeholder="Write a short bio that sounds like you..."
                  className="w-full p-3.5 rounded-xl bg-subtle border border-line text-[14px] text-ink placeholder:text-ink-muted focus:border-tinder-pink focus:outline-none resize-none transition-colors duration-150"
                />
                <p className="text-right text-[12px] text-ink-muted mt-1 tabular-nums">
                  {bio.length}/500
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <Field label="Job title" value={jobTitle} onChange={setJobTitle} placeholder="Product Designer" />
                <Field label="Company" value={company} onChange={setCompany} placeholder="Studio" />
                <Field label="School" value={school} onChange={setSchool} placeholder="University" />
                <Field label="Living in" value={city} onChange={setCity} placeholder="San Francisco, CA" />
              </div>
            </section>

            {/* Interests */}
            <section className="rounded-2xl bg-card border border-line p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-ink">Interests</h2>
                <span className="text-[13px] text-ink-muted tabular-nums">
                  {interests.length}/10
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={cn(
                        "px-3.5 py-1.5 rounded-full border text-[13px] font-medium transition-colors duration-150 cursor-pointer",
                        active
                          ? "border-tinder-pink bg-tinder-pink/10 text-tinder-pink"
                          : "border-line bg-subtle text-ink-secondary hover:border-line-strong"
                      )}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Prompts Editor */}
            <section className="rounded-2xl bg-card border border-line p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-[16px] font-bold text-ink">Prompts</h2>
                  <p className="text-[13px] text-ink-muted">
                    Add up to 3 conversation starters.
                  </p>
                </div>
                {prompts.length < 3 && (
                  <button
                    type="button"
                    onClick={addPrompt}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-line-strong text-[13px] font-bold text-ink hover:bg-hover transition-colors duration-150 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add prompt
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {prompts.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-subtle border border-line space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={p.question}
                        onChange={(e) =>
                          updatePrompt(idx, { question: e.target.value })
                        }
                        className="flex-1 bg-transparent text-[13px] font-bold text-ink focus:outline-none cursor-pointer"
                      >
                        {PROMPT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-card text-ink">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => removePrompt(idx)}
                        aria-label="Remove prompt"
                        className="text-ink-muted hover:text-nope transition-colors duration-150 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={p.answer}
                      onChange={(e) =>
                        updatePrompt(idx, { answer: e.target.value })
                      }
                      placeholder="Write your answer..."
                      className="w-full h-10 px-3 rounded-lg bg-card border border-line text-[14px] text-ink placeholder:text-ink-muted focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Lifestyle Basics */}
            <section className="rounded-2xl bg-card border border-line p-5 space-y-4">
              <h2 className="text-[16px] font-bold text-ink">Basics & lifestyle</h2>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <SelectField
                  label="Looking for"
                  value={lookingFor}
                  onChange={setLookingFor}
                  options={LIFESTYLE_OPTIONS.looking_for}
                />
                <Field
                  label="Height (cm)"
                  value={heightCm}
                  onChange={setHeightCm}
                  placeholder="175"
                  type="number"
                />
                <SelectField
                  label="Zodiac"
                  value={zodiac}
                  onChange={setZodiac}
                  options={LIFESTYLE_OPTIONS.zodiac}
                />
                <SelectField
                  label="Workout"
                  value={workout}
                  onChange={setWorkout}
                  options={LIFESTYLE_OPTIONS.workout}
                />
                <SelectField
                  label="Drinking"
                  value={drinking}
                  onChange={setDrinking}
                  options={LIFESTYLE_OPTIONS.drinking}
                />
                <SelectField
                  label="Smoking"
                  value={smoking}
                  onChange={setSmoking}
                  options={LIFESTYLE_OPTIONS.smoking}
                />
              </div>
            </section>

            {/* Anthem */}
            <section className="rounded-2xl bg-card border border-line p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Music className="w-4.5 h-4.5 text-[#1DB954]" />
                <h2 className="text-[16px] font-bold text-ink">My anthem</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <Field
                  label="Song title"
                  value={anthemTitle}
                  onChange={setAnthemTitle}
                  placeholder="Midnight City"
                />
                <Field
                  label="Artist"
                  value={anthemArtist}
                  onChange={setAnthemArtist}
                  placeholder="M83"
                />
              </div>
              <Field
                label="Album cover URL (optional)"
                value={anthemCoverUrl}
                onChange={setAnthemCoverUrl}
                placeholder="https://..."
              />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="block text-[13px] font-semibold text-ink-secondary mb-1.5">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 px-3.5 rounded-xl bg-subtle border border-line text-[14px] text-ink placeholder:text-ink-muted focus:border-tinder-pink focus:outline-none transition-colors duration-150 tabular-nums"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
}) {
  return (
    <label className="block">
      <span className="block text-[13px] font-semibold text-ink-secondary mb-1.5">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 px-3.5 rounded-xl bg-subtle border border-line text-[14px] text-ink focus:border-tinder-pink focus:outline-none transition-colors duration-150 cursor-pointer"
      >
        <option value="" className="bg-card text-ink">
          Not specified
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-card text-ink">
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Upload } from "lucide-react";
import { INTEREST_OPTIONS, LIFESTYLE_OPTIONS } from "@/lib/constants";
import { TinderFlame } from "@/components/shell/TinderFlame";
import { cn } from "@/lib/utils";

export interface OnboardingPayload {
  display_name: string;
  birth_date: string;
  gender: string;
  interested_in: string;
  city: string;
  interests: string[];
  photoFile?: File | null;
}

interface OnboardingWizardProps {
  initialName?: string;
  onComplete: (data: OnboardingPayload) => Promise<void>;
  onSkip?: () => void;
}

export function OnboardingWizard({
  initialName = "",
  onComplete,
  onSkip,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(initialName);
  const [birthDate, setBirthDate] = useState("1999-06-15");
  const [city, setCity] = useState("San Francisco, CA");
  const [gender, setGender] = useState<string>("Woman");
  const [interestedIn, setInterestedIn] = useState<string>("everyone");
  const [interests, setInterests] = useState<string[]>(["Coffee", "Travel", "Live Music"]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [maxBirthDate] = useState(() =>
    new Date(Date.now() - 18 * 365.25 * 86400000).toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 4;

  const toggleInterest = (item: string) => {
    setInterests((prev) => {
      if (prev.includes(item)) return prev.filter((i) => i !== item);
      if (prev.length >= 8) return prev;
      return [...prev, item];
    });
  };

  const handlePhotoChange = (file?: File | null) => {
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const canNext = () => {
    if (step === 0) return displayName.trim().length >= 2 && !!birthDate;
    if (step === 1) return !!gender && !!interestedIn;
    if (step === 2) return interests.length >= 1;
    return true;
  };

  const handleFinish = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await onComplete({
        display_name: displayName.trim(),
        birth_date: birthDate,
        gender,
        interested_in: interestedIn,
        city: city.trim(),
        interests,
        photoFile,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save profile details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-stage flex flex-col">
      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-line">
        <div
          className="h-full bg-tinder-gradient-horizontal transition-[width] duration-300 ease-out"
          style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
        />
      </div>

      <header className="px-6 h-16 flex items-center justify-between max-w-[600px] w-full mx-auto">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          aria-label="Previous step"
          className="w-9 h-9 rounded-full flex items-center justify-center text-ink-secondary hover:bg-hover disabled:opacity-30 transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5">
          <TinderFlame className="w-5 h-6" />
          <span className="text-[18px] font-extrabold tracking-[-0.03em] text-ink">
            tinder
          </span>
        </div>

        {onSkip ? (
          <button
            type="button"
            onClick={onSkip}
            className="text-[13px] font-semibold text-ink-muted hover:text-ink transition-colors duration-150 cursor-pointer"
          >
            Skip
          </button>
        ) : (
          <span className="w-9" />
        )}
      </header>

      <main className="flex-1 flex flex-col justify-between max-w-[560px] w-full mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
                    Tell us about you
                  </h1>
                  <p className="text-[15px] text-ink-muted mt-1.5">
                    This is how you will show up to potential matches.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="ob-name"
                      className="block text-[13px] font-semibold text-ink-secondary mb-1.5"
                    >
                      First name
                    </label>
                    <input
                      id="ob-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-12 px-4 rounded-xl bg-card border border-line text-[15px] text-ink focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ob-dob"
                      className="block text-[13px] font-semibold text-ink-secondary mb-1.5"
                    >
                      Birthday
                    </label>
                    <input
                      id="ob-dob"
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      max={maxBirthDate}
                      className="w-full h-12 px-4 rounded-xl bg-card border border-line text-[15px] text-ink tabular-nums focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ob-city"
                      className="block text-[13px] font-semibold text-ink-secondary mb-1.5"
                    >
                      City
                    </label>
                    <input
                      id="ob-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="San Francisco, CA"
                      className="w-full h-12 px-4 rounded-xl bg-card border border-line text-[15px] text-ink focus:border-tinder-pink focus:outline-none transition-colors duration-150"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
                    Who should we show you?
                  </h1>
                  <p className="text-[15px] text-ink-muted mt-1.5">
                    You can update this anytime in Discovery Settings.
                  </p>
                </div>

                <div>
                  <p className="text-[13px] font-semibold text-ink-secondary mb-2.5">
                    I am
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {LIFESTYLE_OPTIONS.gender.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setGender(option)}
                        className={cn(
                          "h-12 rounded-xl border text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                          gender === option
                            ? "border-tinder-pink bg-tinder-pink/10 text-tinder-pink"
                            : "border-line bg-card text-ink hover:bg-hover"
                        )}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[13px] font-semibold text-ink-secondary mb-2.5">
                    Show me
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {LIFESTYLE_OPTIONS.interested_in.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setInterestedIn(opt.value)}
                        className={cn(
                          "h-12 rounded-xl border text-[14px] font-semibold transition-colors duration-150 cursor-pointer",
                          interestedIn === opt.value
                            ? "border-tinder-pink bg-tinder-pink/10 text-tinder-pink"
                            : "border-line bg-card text-ink hover:bg-hover"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
                    Pick your interests
                  </h1>
                  <p className="text-[15px] text-ink-muted mt-1.5">
                    Select up to 8 interests so we can highlight shared vibes.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const selected = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={cn(
                          "px-4 py-2 rounded-full border text-[14px] font-medium transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5",
                          selected
                            ? "border-tinder-pink bg-tinder-pink/10 text-tinder-pink"
                            : "border-line bg-card text-ink-secondary hover:border-line-strong"
                        )}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink">
                    Add your best photo
                  </h1>
                  <p className="text-[15px] text-ink-muted mt-1.5">
                    You can add up to 6 photos later in Edit Profile.
                  </p>
                </div>

                <label className="relative flex flex-col items-center justify-center aspect-[3/4] max-w-[260px] mx-auto rounded-2xl border-2 border-dashed border-line-strong bg-card overflow-hidden cursor-pointer hover:border-tinder-pink transition-colors duration-150">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-6">
                      <div className="w-12 h-12 rounded-full bg-tinder-gradient text-white flex items-center justify-center mx-auto mb-3">
                        <Upload className="w-5 h-5" />
                      </div>
                      <p className="text-[15px] font-bold text-ink">
                        Upload photo
                      </p>
                      <p className="text-[13px] text-ink-muted mt-1">
                        JPG, PNG or WebP
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handlePhotoChange(e.target.files?.[0])}
                  />
                </label>

                {error && (
                  <p
                    className="text-center text-[13px] font-medium text-nope"
                    role="alert"
                  >
                    {error}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="pt-8">
          <button
            type="button"
            disabled={!canNext() || submitting}
            onClick={() => {
              if (step < totalSteps - 1) setStep((s) => s + 1);
              else handleFinish();
            }}
            className="w-full h-12 rounded-full bg-tinder-gradient text-white text-[15px] font-bold flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-45 transition-[filter,opacity] duration-150 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin" />
            ) : (
              <>
                <span>{step === totalSteps - 1 ? "Start swiping" : "Continue"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}

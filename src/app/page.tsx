"use client";

import { AppProvider, useApp } from "@/components/providers/AppProvider";
import { AppShell } from "@/components/shell/AppShell";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { OnboardingWizard } from "@/components/auth/OnboardingWizard";
import { TinderFlame } from "@/components/shell/TinderFlame";

function AppRoot() {
  const {
    currentUser,
    authLoading,
    authError,
    clearAuthError,
    needsOnboarding,
    completeOnboarding,
    skipOnboarding,
    handleDemoLogin,
    handleSignIn,
    handleSignUp,
  } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-dvh w-full bg-tinder-gradient flex flex-col items-center justify-center gap-3 text-white">
        <TinderFlame variant="white" className="w-12 h-14 animate-pulse" />
        <span className="text-[20px] font-extrabold tracking-[-0.03em]">
          tinder
        </span>
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingWizard
        initialName={currentUser?.display_name ?? ""}
        onComplete={completeOnboarding}
        onSkip={currentUser ? skipOnboarding : undefined}
      />
    );
  }

  if (!currentUser) {
    return (
      <AuthScreen
        onDemoLogin={handleDemoLogin}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
        error={authError}
        onClearError={clearAuthError}
      />
    );
  }

  return <AppShell />;
}

export default function HomePage() {
  return (
    <AppProvider>
      <AppRoot />
    </AppProvider>
  );
}

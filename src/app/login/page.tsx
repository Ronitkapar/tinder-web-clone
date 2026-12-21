"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppProvider, useApp } from "@/components/providers/AppProvider";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { OnboardingWizard } from "@/components/auth/OnboardingWizard";
import { TinderFlame } from "@/components/shell/TinderFlame";

function LoginRoot() {
  const router = useRouter();
  const {
    currentUser,
    authLoading,
    authError,
    clearAuthError,
    needsOnboarding,
    completeOnboarding,
    handleDemoLogin,
    handleSignIn,
    handleSignUp,
  } = useApp();

  useEffect(() => {
    if (!authLoading && currentUser && !needsOnboarding) {
      router.replace("/");
    }
  }, [authLoading, currentUser, needsOnboarding, router]);

  if (authLoading) {
    return (
      <div className="min-h-dvh w-full bg-tinder-gradient flex items-center justify-center">
        <TinderFlame variant="white" className="w-12 h-14 animate-pulse" />
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingWizard
        onComplete={async (data) => {
          await completeOnboarding(data);
          router.replace("/");
        }}
      />
    );
  }

  return (
    <AuthScreen
      onDemoLogin={async () => {
        await handleDemoLogin();
        router.replace("/");
      }}
      onSignIn={async (email, password) => {
        await handleSignIn(email, password);
        router.replace("/");
      }}
      onSignUp={handleSignUp}
      error={authError}
      onClearError={clearAuthError}
    />
  );
}

export default function LoginPage() {
  return (
    <AppProvider>
      <LoginRoot />
    </AppProvider>
  );
}

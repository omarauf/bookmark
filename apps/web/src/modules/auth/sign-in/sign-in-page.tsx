import { SignInContent } from "./sign-in-content";

export function SignInPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col gap-6 rounded-lg bg-card p-6 shadow">
          <div className="flex flex-col items-center gap-2">
            <h1 className="font-bold text-2xl tracking-tight">Welcome back</h1>
            <p className="text-balance text-muted-foreground text-sm">
              Enter your email below to login to your account
            </p>
          </div>

          <SignInContent />
        </div>
      </div>
    </div>
  );
}

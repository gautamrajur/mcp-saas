"use client";

import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

const errorMessages: Record<string, string> = {
  Configuration: "There is a problem with the server configuration.",
  AccessDenied: "You do not have permission to sign in.",
  Verification: "The verification token has expired or has already been used.",
  Default: "An error occurred during authentication.",
  OAuthAccountNotLinked: "An account with this email already exists. Please sign in with your original provider.",
  OAuthCallback: "Error in OAuth callback. Please check your OAuth app configuration.",
  OAuthCreateAccount: "Could not create OAuth account. Please try again.",
  EmailCreateAccount: "Could not create email account. Please try again.",
  Callback: "Error in callback handler.",
  OAuthSignin: "Error in OAuth sign in. Please check your OAuth credentials.",
  EmailSignin: "Error sending email. Please check your email configuration.",
  CredentialsSignin: "Sign in failed. Check the details you provided are correct.",
  SessionRequired: "Please sign in to access this page.",
};

export default function AuthErrorPage() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") || "Default";
  const errorMessage = errorMessages[error] || errorMessages.Default;

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <CardTitle className="text-2xl font-bold">Authentication Error</CardTitle>
          </div>
          <CardDescription>
            {errorMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error === "OAuthSignin" && (
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <p className="text-sm font-medium">Common OAuth Issues:</p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Check that OAuth credentials are set in .env.local</li>
                <li>Verify callback URL matches exactly in OAuth app settings</li>
                <li>For Google: Ensure OAuth consent screen is configured</li>
                <li>For Google: Make sure Google+ API is enabled</li>
                <li>Restart the dev server after adding credentials</li>
              </ul>
            </div>
          )}

          {error === "OAuthCallback" && (
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <p className="text-sm font-medium">Callback URL Check:</p>
              <p className="text-sm text-muted-foreground">
                Make sure your OAuth app has this exact callback URL:
              </p>
              <code className="block text-xs bg-background p-2 rounded mt-2">
                http://localhost:3000/api/auth/callback/google
              </code>
            </div>
          )}

          <div className="flex gap-2">
            <Button asChild variant="outline" className="flex-1">
              <Link href="/auth/signin">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Sign In
              </Link>
            </Button>
            <Button asChild className="flex-1">
              <Link href="/auth/signup">Try Again</Link>
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            Error code: <code className="text-xs">{error}</code>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


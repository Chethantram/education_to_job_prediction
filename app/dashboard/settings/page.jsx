"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { passwordSchema } from "@/lib/schema";



const notificationSchema = z.object({
  emailNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  weeklySummary: z.boolean(),
});

const privacySchema = z.object({
  profileVisibility: z.boolean(),
  dataAnalytics: z.boolean(),
});

// ── Password Strength Helper ──────────────────────────────
const getStrength = (password) => {
  if (!password) return null;
  if (password.length >= 12) return { label: "Strong", color: "text-green-600" };
  if (password.length >= 8) return { label: "Medium", color: "text-yellow-600" };
  return { label: "Weak", color: "text-red-500" };
};

export default function SettingsPage() {
  const navigate = useRouter();
  const [user, setUser] = useState(null);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // Load user from localStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem("userData");
      if (cached) {
        const parsed = JSON.parse(cached);
        setUser(parsed.user);
      }
    } catch {}
  }, []);

  const toggleShow = (field) =>
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));

  // ── Password Form ─────────────────────────────────────
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch: watchPassword,
    reset: resetPassword,
    setError: setPasswordError,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordValue = watchPassword("newPassword");
  const confirmPasswordValue = watchPassword("confirmPassword");
  const strength = getStrength(newPasswordValue);

  const onPasswordSubmit = async (data) => {
    try {
      const res = await axios.post(
        "/api/auth/update-password",
        {
          userId: user?.id,
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        },
        { withCredentials: true }
      );
      toast.success(res.data.message || "Password updated successfully!");
      resetPassword();
    } catch (error) {
      const message =
        error.response?.data?.message || "Something went wrong. Try again.";
      toast.error(message);
      // Map 401 to inline field error
      if (error.response?.status === 401) {
        setPasswordError("currentPassword", {
          type: "manual",
          message: "Current password is incorrect.",
        });
      }
    }
  };

  // ── Notification Form ─────────────────────────────────
  const {
    handleSubmit: handleNotificationSubmit,
    watch: watchNotification,
    setValue: setNotificationValue,
    formState: { isSubmitting: isNotificationSubmitting },
  } = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      emailNotifications: true,
      marketingEmails: false,
      weeklySummary: true,
    },
  });

  const notifications = watchNotification();

  const onNotificationSubmit = async (data) => {
    try {
      await axios.post(
        "/api/user/notifications",
        { userId: user?.id, ...data },
        { withCredentials: true }
      );
      toast.success("Notification preferences saved!");
    } catch {
      toast.error("Failed to save notification preferences.");
    }
  };

  // ── Privacy Form ──────────────────────────────────────
  const {
    handleSubmit: handlePrivacySubmit,
    watch: watchPrivacy,
    setValue: setPrivacyValue,
    formState: { isSubmitting: isPrivacySubmitting },
  } = useForm({
    resolver: zodResolver(privacySchema),
    defaultValues: {
      profileVisibility: true,
      dataAnalytics: true,
    },
  });

  const privacy = watchPrivacy();

  const onPrivacySubmit = async (data) => {
    try {
      await axios.post(
        "/api/user/privacy",
        { userId: user?.id, ...data },
        { withCredentials: true }
      );
      toast.success("Privacy settings saved!");
    } catch {
      toast.error("Failed to save privacy settings.");
    }
  };

  // ── Download Data ─────────────────────────────────────
  const handleDownloadData = async () => {
    try {
      const { data } = await axios.get(`/api/user/export?userId=${user?.id}`, {
        withCredentials: true,
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "my-data.json");
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Data downloaded successfully!");
    } catch {
      toast.error("Failed to download data.");
    }
  };

  // ── Delete Account ────────────────────────────────────
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`/api/auth/delete?userId=${user?.id}`, {
        withCredentials: true,
      });
      localStorage.clear();
      toast.success("Account deleted.");
      navigate.replace("/");
    } catch {
      toast.error("Failed to delete account. Try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-muted-foreground mt-2">
          Manage your account preferences and notification settings.
        </p>
      </div>

      {/* ── Account / Password ── */}
      <div className="bg-card rounded-lg border border-border p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-bold text-foreground">Account Settings</h3>
        </div>

        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
          {/* Email read-only */}
          <div>
            <Label className="block mb-2">Email Address</Label>
            <Input
              type="email"
              value={user?.email || ""}
              disabled
              className="bg-secondary"
            />
          </div>

          {/* Current Password */}
          <div className="space-y-1">
            <Label className="block mb-2">Current Password</Label>
            <div className="relative">
              <Input
                {...registerPassword("currentPassword")}
                type={showPasswords.current ? "text" : "password"}
                placeholder="••••••••"
                className={`pr-10 bg-input ${
                  passwordErrors.currentPassword ? "border-red-500" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => toggleShow("current")}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.current ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordErrors.currentPassword && (
              <p className="text-xs text-red-500">
                {passwordErrors.currentPassword.message}
              </p>
            )}
          </div>

          {/* New Password */}
          <div className="space-y-1">
            <Label className="block mb-2">New Password</Label>
            <div className="relative">
              <Input
                {...registerPassword("newPassword")}
                type={showPasswords.new ? "text" : "password"}
                placeholder="••••••••"
                className={`pr-10 bg-input ${
                  passwordErrors.newPassword ? "border-red-500" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => toggleShow("new")}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.new ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordErrors.newPassword && (
              <p className="text-xs text-red-500">
                {passwordErrors.newPassword.message}
              </p>
            )}
            {newPasswordValue && !passwordErrors.newPassword && strength && (
              <p className="text-xs text-muted-foreground">
                Strength:{" "}
                <span className={`font-medium ${strength.color}`}>
                  {strength.label}
                </span>
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <Label className="block mb-2">Confirm New Password</Label>
            <div className="relative">
              <Input
                {...registerPassword("confirmPassword")}
                type={showPasswords.confirm ? "text" : "password"}
                placeholder="••••••••"
                className={`pr-10 bg-input ${
                  passwordErrors.confirmPassword ? "border-red-500" : ""
                }`}
              />
              <button
                type="button"
                onClick={() => toggleShow("confirm")}
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPasswords.confirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordErrors.confirmPassword && (
              <p className="text-xs text-red-500">
                {passwordErrors.confirmPassword.message}
              </p>
            )}
            {confirmPasswordValue &&
              newPasswordValue === confirmPasswordValue &&
              !passwordErrors.confirmPassword && (
                <p className="text-xs text-green-600">✓ Passwords match</p>
              )}
          </div>

          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90"
            disabled={isPasswordSubmitting}
          >
            {isPasswordSubmitting ? (
              <span className="animate-pulse">Updating...</span>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>
      </div>

      {/* ── Notification Settings ── */}
      <div className="bg-card rounded-lg border border-border p-6 space-y-6">
        <h3 className="text-lg font-bold text-foreground">
          Notification Preferences
        </h3>

        <form
          onSubmit={handleNotificationSubmit(onNotificationSubmit)}
          className="space-y-6"
        >
          <div className="space-y-4">
            {[
              {
                key: "emailNotifications",
                label: "Email Notifications",
                description: "Receive updates about your predictions",
              },
              {
                key: "marketingEmails",
                label: "Marketing Emails",
                description: "New features and special offers",
              },
              {
                key: "weeklySummary",
                label: "Weekly Summary",
                description: "Get a summary of your activity",
              },
            ].map(({ key, label, description }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                <Switch
                  checked={notifications[key]}
                  onCheckedChange={(val) => setNotificationValue(key, val)}
                />
              </div>
            ))}
          </div>

          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90"
            disabled={isNotificationSubmitting}
          >
            {isNotificationSubmitting ? (
              <span className="animate-pulse">Saving...</span>
            ) : (
              "Save Preferences"
            )}
          </Button>
        </form>
      </div>

      {/* ── Privacy Settings ── */}
      <div className="bg-card rounded-lg border border-border p-6 space-y-6">
        <h3 className="text-lg font-bold text-foreground">Privacy & Data</h3>

        <form
          onSubmit={handlePrivacySubmit(onPrivacySubmit)}
          className="space-y-6"
        >
          <div className="space-y-4">
            {[
              {
                key: "profileVisibility",
                label: "Profile Visibility",
                description: "Show your profile to other users",
              },
              {
                key: "dataAnalytics",
                label: "Data Analytics",
                description: "Help us improve with your data",
              },
            ].map(({ key, label, description }) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                <Switch
                  checked={privacy[key]}
                  onCheckedChange={(val) => setPrivacyValue(key, val)}
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleDownloadData}
            >
              Download My Data
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={isPrivacySubmitting}
            >
              {isPrivacySubmitting ? (
                <span className="animate-pulse">Saving...</span>
              ) : (
                "Save Privacy Settings"
              )}
            </Button>
          </div>
        </form>
      </div>

      {/* ── Danger Zone ── */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 space-y-4">
        <h3 className="text-lg font-bold text-red-900">Danger Zone</h3>
        <p className="text-sm text-red-800">
          These actions cannot be undone. Please proceed with caution.
        </p>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full">
              Delete Account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete your account and all your prediction
                history. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete My Account"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
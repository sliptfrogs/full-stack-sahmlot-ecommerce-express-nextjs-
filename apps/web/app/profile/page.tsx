"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useMe, useUpdateProfile, useChangePassword } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { User, LogOut, Shield, KeyRound, Loader2, CheckCircle2, ShoppingBag } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const UserAvatar = ({
    src,
    name,
    className = "h-14 w-14",
}: {
    src?: string | null;
    name?: string | null;
    className?: string;
}) => {
    const [imgError, setImgError] = useState(false);

    if (src && !imgError) {
        return (
            <div className={cn("relative overflow-hidden rounded-full border border-border bg-secondary flex-shrink-0", className)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={src}
                    alt={name ?? "User Avatar"}
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                />
            </div>
        );
    }

    // Default fallback placeholder avatar when user hasn't uploaded an image yet
    const initial = name ? name[0].toUpperCase() : null;

    return (
        <div className={cn("relative grid place-items-center rounded-full bg-foreground text-background font-serif text-xl shadow-sm flex-shrink-0", className)}>
            {initial ? (
                <span>{initial}</span>
            ) : (
                <User className="h-1/2 w-1/2 opacity-80" />
            )}
        </div>
    );
};

const ProfilePage = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, isAuthenticated, clearAuth } = useAuthStore();
    const { data: meData, isLoading: loadingMe } = useMe();

    const currentUser = meData ?? user;

    const { mutate: updateProfile, isPending: updatingProfile } = useUpdateProfile();
    const { mutate: changePassword, isPending: changingPassword } = useChangePassword();

    // Form states
    const [firstName, setFirstName] = useState(currentUser?.profile?.first_name ?? "");
    const [lastName, setLastName] = useState(currentUser?.profile?.last_name ?? "");
    const [phone, setPhone] = useState(currentUser?.profile?.phone_number ?? "");
    const [profileSuccess, setProfileSuccess] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);

    // Sync state when currentUser or profile updates
    useEffect(() => {
        if (currentUser?.profile) {
            if (currentUser.profile.first_name) {
                setFirstName(currentUser.profile.first_name);
            }
            if (currentUser.profile.last_name) {
                setLastName(currentUser.profile.last_name);
            }
            if (currentUser.profile.phone_number !== undefined) {
                setPhone(currentUser.profile.phone_number ?? "");
            }
        }
    }, [currentUser?.profile?.first_name, currentUser?.profile?.last_name, currentUser?.profile?.phone_number]);

    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [passwordError, setPasswordError] = useState<string | null>(null);

    const handleLogout = () => {
        clearAuth();
        queryClient.clear();
        router.push("/login");
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProfileError(null);
        setProfileSuccess(false);

        const trimmedFirst = firstName.trim();
        const trimmedLast = lastName.trim();

        if (!trimmedFirst) {
            setProfileError("First name cannot be empty");
            return;
        }
        if (!trimmedLast) {
            setProfileError("Last name cannot be empty");
            return;
        }

        updateProfile(
            {
                first_name: trimmedFirst,
                last_name: trimmedLast,
                ...(phone.trim() ? { phone_number: phone.trim() } : {}),
            },
            {
                onSuccess: () => {
                    setProfileSuccess(true);
                    setTimeout(() => setProfileSuccess(false), 3000);
                },
                onError: (err: unknown) => {
                    setProfileError(
                        err instanceof Error ? err.message : "Failed to update profile"
                    );
                },
            }
        );
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);
        setPasswordSuccess(false);

        if (newPassword.length < 6) {
            setPasswordError("New password must be at least 6 characters");
            return;
        }

        changePassword(
            { old_password: oldPassword, new_password: newPassword },
            {
                onSuccess: () => {
                    setPasswordSuccess(true);
                    setOldPassword("");
                    setNewPassword("");
                    setTimeout(() => setPasswordSuccess(false), 3000);
                },
                onError: (err: unknown) => {
                    setPasswordError(
                        err instanceof Error ? err.message : "Failed to change password"
                    );
                },
            }
        );
    };

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || loadingMe) {
        return (
            <section className="container-page py-24 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </section>
        );
    }

    if (!isAuthenticated && !currentUser) {
        return (
            <section className="container-page py-24 max-w-md text-center mx-auto">
                <User className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h1 className="font-serif text-3xl">Sign In Required</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Please sign in to view your profile and account settings.
                </p>
                <Button asChild className="mt-6 rounded-none">
                    <Link href="/login">Sign In</Link>
                </Button>
            </section>
        );
    }

    const inputClass =
        "w-full border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground";

    return (
        <section className="container-page py-12 lg:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                <div>
                    <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Account</span>
                    <h1 className="mt-1 font-serif text-3xl sm:text-4xl">My Profile</h1>
                </div>
                <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-none border-destructive/40 text-destructive hover:bg-destructive/10"
                >
                    <LogOut className="h-4 w-4" />
                    Log Out
                </Button>
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-[300px_1fr]">
                <div className="border border-border bg-secondary/30 p-6 h-fit space-y-6">
                    <div className="flex items-center gap-4">
                        <UserAvatar
                            src={currentUser?.profile?.avatar_url}
                            name={currentUser?.profile?.first_name ?? currentUser?.email}
                            className="h-14 w-14"
                        />
                        <div>
                            <h2 className="font-medium text-lg">
                                {currentUser?.profile?.first_name} {currentUser?.profile?.last_name}
                            </h2>
                            <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
                        </div>
                    </div>

                    {currentUser?.role === "ADMIN" && (
                        <div className="inline-flex items-center gap-1.5 rounded bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
                            <Shield className="h-3.5 w-3.5" />
                            Administrator
                        </div>
                    )}

                    <div className="border-t border-border pt-4 space-y-2 text-xs text-muted-foreground">
                        <p>User ID: <span className="font-mono text-foreground">{currentUser?.id}</span></p>
                        <p>Account Type: <span className="font-medium text-foreground">{currentUser?.role ?? "USER"}</span></p>
                    </div>

                    <Button asChild variant="default" className="w-full rounded-none font-bold">
                        <Link href="/orders" className="flex items-center justify-center gap-2">
                            <ShoppingBag className="h-4 w-4" /> View Order History
                        </Link>
                    </Button>

                    {currentUser?.role === "ADMIN" && (
                        <Button asChild variant="outline" className="w-full rounded-none">
                            <Link href="/admin">Go to Admin Panel</Link>
                        </Button>
                    )}
                </div>

                {/* Right Form Cards */}
                <div className="space-y-10">
                    {/* Personal Info Form */}
                    <div className="border border-border p-6 sm:p-8 bg-background">
                        <h3 className="font-serif text-xl mb-6">Personal Information</h3>

                        <form onSubmit={handleProfileSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">
                                        First Name
                                    </label>
                                    <input
                                        required
                                        type="text"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">
                                        Last Name
                                    </label>
                                    <input
                                        required
                                        type="text"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">
                                    Phone Number (Optional)
                                </label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="+855 12 345 678"
                                    className={inputClass}
                                />
                            </div>

                            {profileSuccess && (
                                <div className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-600">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Profile updated successfully!
                                </div>
                            )}

                            {profileError && (
                                <div className="rounded border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                                    {profileError}
                                </div>
                            )}

                            <Button type="submit" disabled={updatingProfile} className="rounded-none">
                                {updatingProfile ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                            </Button>
                        </form>
                    </div>

                    {/* Change Password Form */}
                    <div className="border border-border p-6 sm:p-8 bg-background">
                        <div className="flex items-center gap-2 mb-6">
                            <KeyRound className="h-5 w-5 text-muted-foreground" />
                            <h3 className="font-serif text-xl">Change Password</h3>
                        </div>

                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">
                                    Current Password
                                </label>
                                <input
                                    required
                                    type="password"
                                    value={oldPassword}
                                    onChange={(e) => setOldPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-1">
                                    New Password
                                </label>
                                <input
                                    required
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className={inputClass}
                                />
                            </div>

                            {passwordSuccess && (
                                <div className="flex items-center gap-2 rounded border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-600">
                                    <CheckCircle2 className="h-4 w-4" />
                                    Password changed successfully!
                                </div>
                            )}

                            {passwordError && (
                                <div className="rounded border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
                                    {passwordError}
                                </div>
                            )}

                            <Button type="submit" disabled={changingPassword} variant="outline" className="rounded-none">
                                {changingPassword ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update Password"}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProfilePage;

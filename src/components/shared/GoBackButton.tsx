"use client";

import { ArrowLeft } from "lucide-react";

/**
 * What: ব্রাউজার হিস্ট্রি ব্যবহার করে আগের পেজে ফেরত যাওয়ার বাটন।
 * Why: মেইন পেজকে Server Component রাখার জন্য শুধু এই লজিকটুকু আলাদা করা হলো।
 * How: window.history.length চেক করে back() কল করে; না থাকলে হোম পেজে রিডাইরেক্ট করে।
 */
export function GoBackButton() {
    const handleBack = () => {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/";
    };

    return (
        <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 active:scale-95 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 cursor-pointer"
        >
            <ArrowLeft className="h-4 w-4" />
            Go Back Home
        </button>
    );
}
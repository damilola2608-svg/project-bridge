"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types";

const LEVELS = [
  { value: "student", label: "Student" },
  { value: "entry", label: "Just starting" },
  { value: "mid", label: "Some experience" },
  { value: "senior", label: "Experienced" },
];

export default function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(formData: FormData) {
    setMsg(null);
    startTransition(async () => {
      const res = await updateProfile(formData);
      if (res.ok) {
        setMsg({ ok: true, text: "Saved." });
        router.refresh();
      } else {
        setMsg({ ok: false, text: res.error });
      }
    });
  }

  return (
    <form action={onSubmit} className="card space-y-4">
      <div>
        <label className="label" htmlFor="full_name">Full name</label>
        <input id="full_name" name="full_name" className="input" defaultValue={profile.full_name ?? ""} required />
      </div>
      <div>
        <label className="label" htmlFor="headline">Headline</label>
        <input id="headline" name="headline" className="input" defaultValue={profile.headline ?? ""} placeholder="e.g. Aspiring data analyst" />
      </div>
      <div>
        <label className="label" htmlFor="location">Location</label>
        <input id="location" name="location" className="input" defaultValue={profile.location ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor="experience_level">Experience level</label>
        <select id="experience_level" name="experience_level" className="input" defaultValue={profile.experience_level ?? "student"}>
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>{l.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="interests">Interests (comma-separated)</label>
        <input id="interests" name="interests" className="input" defaultValue={profile.interests.join(", ")} />
      </div>
      <div>
        <label className="label" htmlFor="skills">Skills (comma-separated)</label>
        <input id="skills" name="skills" className="input" defaultValue={profile.skills.join(", ")} />
      </div>
      <div>
        <label className="label" htmlFor="bio">About you</label>
        <textarea id="bio" name="bio" className="input" rows={4} defaultValue={profile.bio ?? ""} />
      </div>

      {msg && (
        <p className={`rounded-xl px-3 py-2 text-sm ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {msg.text}
        </p>
      )}

      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}

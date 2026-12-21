import { getProfile } from "@/lib/data";
import ProfileForm from "@/components/ProfileForm";
import PageHeader from "@/components/PageHeader";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await getProfile();
  if (!profile) return null;

  return (
    <div className="mx-auto max-w-2xl px-5 py-6">
      <PageHeader title="Your profile" subtitle="Keep this updated — it powers your mentor and matches." />
      <ProfileForm profile={profile} />
    </div>
  );
}

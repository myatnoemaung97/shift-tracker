import LogOutButton from "@/app/ui/auth/LogOutButton";

export default function AccountSettingsTabContent({ email }: { email?: string }) {
  return (
    <div className="border border-gray-200 rounded-md p-3 bg-white">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h1 className="text-lg font-semibold mb-1">アカウント</h1>
          <span className="text-sm text-muted-foreground">{email}</span>
        </div>
        <LogOutButton />
      </div>
    </div>
  );
}

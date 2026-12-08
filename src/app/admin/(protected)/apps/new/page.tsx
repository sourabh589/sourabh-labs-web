import { AppForm } from "@/components/admin/AppForm";

export default function NewAppPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Create New App</h1>
      <AppForm />
    </div>
  );
}

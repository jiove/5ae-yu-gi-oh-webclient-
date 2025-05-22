import { CreateForm } from "./create-form";
import { LoginForm } from "./login-form";

export default async function Home() {
  return (
    <div className="w-full max-w-lg p-4 m-auto bg-zinc-800 rounded-md flex flex-col gap-6">
      <div className="text-xl font-bold">Yu-Gi-Oh! Simulator</div>

      {/* Offline test form */}
      <section className="flex flex-col gap-4">
        <div className="text-lg">Partita locale</div>
        <CreateForm />
      </section>

      {/* Divider */}
      <div className="h-px bg-zinc-700" />

      {/* Login form */}
      <section className="flex flex-col gap-4">
        <div className="text-lg">Gioca online</div>
        <LoginForm />
      </section>
    </div>
  );
}

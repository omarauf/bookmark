import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import z from "zod";
import { useAppForm } from "@/components/form";
import { authClient } from "@/integrations/auth";

export function SignInContent() {
  const navigate = useNavigate({ from: "/sign-in" });
  const queryClient = useQueryClient();

  const onSuccess = () => {
    queryClient.resetQueries();
    navigate({ to: "/", replace: true });
    toast.success("Signed in successfully");
  };

  const form = useAppForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.signIn.email(value, {
        onSuccess,
        onError: ({ error }) => console.error(error),
      });
      return;
    },
    validators: {
      onSubmit: z.object({
        email: z.email(),
        password: z.string().min(8),
      }),
    },
  });

  const onSubmitHandler = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit();
  };

  return (
    <form onSubmit={onSubmitHandler} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <form.AppField name="email">
          {(field) => <field.Input placeholder="user@example.com" type="email" />}
        </form.AppField>

        <form.AppField name="password">
          {(field) => <field.Password placeholder="Password" />}
        </form.AppField>
      </div>

      <form.AppForm>
        <form.SubmitButton className="h-10 w-full px-8 font-semibold">Sign in</form.SubmitButton>
      </form.AppForm>
    </form>
  );
}

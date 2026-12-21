"use client";

import { useAuth } from "@/context/AuthProvider";
import { FilePen, Loader2 } from "lucide-react";
import { splitName } from "@/lib/helpers/help";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { updateProfile } from "@/lib/server/auth";
import { toast } from "@/components/ui/toast";
import { z } from "zod";

import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";

const profileUpdateSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{7,15}$/, "Phone number must be 7 to 15 digits."),
});

type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

const ProfileForm = () => {
  const { user, setUser } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      phoneNumber: user?.profile.phoneNumber || "",
    },
  });

  async function onSubmit(data: ProfileUpdateInput) {
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("phone_number", data.phoneNumber);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await updateProfile(formData);
      if (!res.success) {
        toast.add({
          type: "error",
          description: res.message || "Failed to update profile.",
        });
        return;
      }

      setUser((prev) =>
        prev
          ? {
              ...prev,
              profile: {
                ...prev.profile,
                phoneNumber: data.phoneNumber,
              },
            }
          : prev,
      );
      setAvatarFile(null);
      setShowForm(false);
      toast.add({
        type: "success",
        description: res.message || "Profile updated successfully.",
      });
    } catch {
      toast.add({
        type: "error",
        description: "An error occurred while updating your profile.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="bg-yellow-100 border-[0.5px] rounded-2xl border-yellow-200 p-5 md:p-8 mb-3">
      <div className="flex gap-4 md:gap-5">
        <div className="flex flex-col gap-1">
          <Avatar className="size-15 text-lg md:text-2xl cursor-pointer ">
            <AvatarImage src="https://github.com/shadcn.pnsg" />
            <AvatarFallback
              className={"text-white bg-primary text-lg font-medium"}
            >
              {splitName(user?.profile.fullName || "")}
            </AvatarFallback>
          </Avatar>
        </div>

        {showForm ? (
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full space-y-6"
            id="form"
          >
            <FieldGroup>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <Field className="basis-[49%]">
                  <FieldLabel htmlFor="full_name" className="text-lg-medium">
                    Full Name
                  </FieldLabel>
                  <Input
                    id="full_name"
                    disabled
                    value={user?.profile.fullName || ""}
                  />
                </Field>

                <Controller
                  control={form.control}
                  name="phoneNumber"
                  render={({ field, fieldState }) => (
                    <Field
                      data-invalid={fieldState.invalid}
                      className="basis-[49%]"
                    >
                      <FieldLabel htmlFor="phone" className="text-lg-medium">
                        Phone Number
                      </FieldLabel>

                      <Input
                        id="phone"
                        placeholder="08012345678"
                        inputMode="numeric"
                        onInput={(e: React.FormEvent<HTMLInputElement>) => {
                          const target = e.target as HTMLInputElement;
                          target.value = target.value.replace(/[^0-9]/g, "");
                        }}
                        className="focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[1px]"
                        {...field}
                      />

                      {fieldState.error && fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Field>
                <FieldLabel htmlFor="avatar" className="text-lg-medium">
                  Profile Photo (optional)
                </FieldLabel>
                <Input
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                />
              </Field>

              <div className="flex items-center gap-4">
                <Button
                  type="submit"
                  disabled={isSaving}
                  variant="secondary"
                  className="text-md-medium"
                >
                  {isSaving && <Loader2 className="mr-2 size-4 animate-spin" />}
                  Save Changes
                </Button>
                <Button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowForm(false)}
                  className="text-md-medium bg-transparent text-black hover:text-white"
                >
                  Cancel
                </Button>
              </div>
            </FieldGroup>
          </form>
        ) : (
          <div className="flex flex-1 items-center justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-base md:text-xl font-medium">
                {user?.profile.fullName}
              </h2>
              <h5 className="text-xs md:text-sm font-normal">
                {user?.profile.email}
              </h5>
              <h4 className="text-secondary-600 text-xs md:text-sm font-normal">
                {user?.profile.phoneNumber}
              </h4>
            </div>

            <span
              className="size-10 bg-green-500 rounded-full flex items-center justify-center cursor-pointer"
              onClick={() => setShowForm(true)}
            >
              <FilePen className="text-white" size={20} />
            </span>
          </div>
        )}

        {/* form part */}
      </div>
    </article>
  );
};

export default ProfileForm;

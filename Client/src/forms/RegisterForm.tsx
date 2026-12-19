"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "@/components/Button";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import TextLink from "@/components/TextLink";
import { useAuth } from "@/auth";
import type { NewUser } from "@/types";

const RegisterForm = () => {
  const { signUp } = useAuth();
  const router = useRouter();
  const [signUpError, setSignUpError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewUser>();

  const onSubmit = async (newUser: NewUser) => {
    setSignUpError("");
    try {
      await signUp(newUser);
      router.push("/add-data");
    } catch (error) {
      console.error("Error creating the account:", error);
      setSignUpError(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Budgie can't be reached. Check your connection and try again.",
      );
    }
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="First name"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register("firstName", { required: "Enter your first name" })}
        />
        <Field
          label="Last name (optional)"
          autoComplete="family-name"
          {...register("lastName")}
        />
      </div>
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        hint="Only used to log in."
        error={errors.email?.message}
        {...register("email", {
          required: "Enter your email address",
          pattern: {
            value: /^\S+@\S+$/,
            message: "Enter a full email address",
          },
        })}
      />
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 letters and numbers, with one of each. Don't reuse your bank's."
        error={errors.password?.message}
        {...register("password", {
          required: "Choose a password",
          pattern: {
            value: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,
            message: "Use 8 or more letters and numbers, with one of each",
          },
        })}
      />
      <Field
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword", {
          required: "Enter the password again",
          validate: (value, { password }) =>
            value === password || "The passwords don't match",
        })}
      />
      <FieldError>{signUpError}</FieldError>
      <Button type="submit" isLoading={isSubmitting}>
        Create account
      </Button>
      <div>
        <p>
          <TextLink href="/privacy">See what Budgie stores</TextLink>
        </p>
        <p className="mt-2">
          Already have an account? <TextLink href="/login">Log in</TextLink>
        </p>
      </div>
    </form>
  );
};

export default RegisterForm;

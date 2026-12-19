"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "@/components/Button";
import Field from "@/components/Field";
import FieldError from "@/components/FieldError";
import TextLink from "@/components/TextLink";
import { useAuth } from "@/auth";
import type { Credentials } from "@/types";

const LoginForm = () => {
  const { logIn } = useAuth();
  const [loginError, setLoginError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Credentials>({
    defaultValues:
      process.env.NODE_ENV === "development"
        ? { email: "user@example.com", password: "password1" }
        : { email: "", password: "" },
  });

  const onSubmit = async (credentials: Credentials) => {
    setLoginError("");
    try {
      await logIn(credentials);
    } catch (error) {
      console.error("Error logging in:", error);
      setLoginError(
        error instanceof TypeError
          ? "Budgie can't be reached. Check your connection and try again."
          : "That email and password don't match an account.",
      );
    }
  };

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <Field
        label="Email"
        type="email"
        autoComplete="email"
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
        label="Budgie password"
        type="password"
        autoComplete="current-password"
        hint="Not your bank's. Budgie never asks for that."
        error={errors.password?.message}
        {...register("password", { required: "Enter your password" })}
      />
      <FieldError>{loginError}</FieldError>
      <Button type="submit" isLoading={isSubmitting}>
        Log in
      </Button>
      <p>
        New here? <TextLink href="/register">Create account</TextLink>
      </p>
    </form>
  );
};

export default LoginForm;

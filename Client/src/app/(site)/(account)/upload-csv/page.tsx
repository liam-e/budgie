"use client";

import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { apiFetch } from "@/api";
import Button from "@/components/Button";
import Field from "@/components/Field";
import PerchedPanel from "@/components/PerchedPanel";
import { useRefetch } from "@/queries";
import { message } from "@/utils/message";

const UploadCsvPage = () => {
  const router = useRouter();
  const refetchTransactions = useRefetch("transactions");
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a CSV file first.");
      return;
    }

    setError("");
    setIsUploading(true);
    try {
      const response = await apiFetch("/Transactions/UploadCsv", {
        method: "POST",
        body: formData,
      });
      // This endpoint answers in plain text, whether or not it worked.
      const text = await response.text();
      if (response.ok) {
        await refetchTransactions();
        message(text);
        router.push("/dashboard");
      } else {
        setError(text);
      }
    } catch (error) {
      console.error("Error uploading the file:", error);
      setError("The file couldn't be uploaded. Check your connection.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <PerchedPanel title="Upload a CSV">
      <form className="flex flex-col items-start gap-6" onSubmit={handleSubmit}>
        <p>
          The file needs a heading row, then a date like 05 Jan 2026, a
          description, any third column, the amount and the balance. Budgie
          ignores the balance.
        </p>
        <Field
          label="CSV file"
          name="file"
          type="file"
          accept=".csv,text/csv"
          className="w-full border-3 p-3 file:mr-4 file:border-3 file:border-solid file:bg-white file:px-3 file:py-1 file:font-bold"
          error={error}
        />
        <Button type="submit" isLoading={isUploading}>
          Upload
        </Button>
      </form>
    </PerchedPanel>
  );
};

export default UploadCsvPage;

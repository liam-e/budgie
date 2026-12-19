import type { BankAccount } from "@/banks";
import { formatCurrency } from "@/utils/format";
import Button from "./Button";

interface AccountPickerProps {
  accounts: BankAccount[];
  /** The ids of those that are ticked to begin with. */
  chosen: string[];
  submitText: string;
  isLoading: boolean;
  onSubmit: (accounts: BankAccount[]) => void;
}

const AccountPicker = ({
  accounts,
  chosen,
  submitText,
  isLoading,
  onSubmit,
}: AccountPickerProps) => {
  if (accounts.length === 0) {
    return (
      <p>There are none with transactions. Connect one, then try again.</p>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const ids = new FormData(event.currentTarget).getAll("account");
        onSubmit(accounts.filter((account) => ids.includes(account.id)));
      }}
    >
      <fieldset className="mb-5 divide-y-3 border-3">
        <legend className="sr-only">Accounts</legend>
        {accounts.map(({ id, name, balance }) => (
          <label
            key={id}
            className="flex cursor-pointer items-center gap-3 p-3 hover:bg-sun has-checked:bg-lime"
          >
            <input
              type="checkbox"
              name="account"
              value={id}
              defaultChecked={chosen.includes(id)}
              className="size-5 shrink-0 accent-black"
            />
            <span className="min-w-0 grow">{name}</span>
            <span className="font-bold tabular-nums">
              {formatCurrency(balance)}
            </span>
          </label>
        ))}
      </fieldset>
      <Button type="submit" isLoading={isLoading}>
        {submitText}
      </Button>
    </form>
  );
};

export default AccountPicker;

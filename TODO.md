# To do

- [ ] Use migrations outside development, so that the tables of an existing database can change. First make the
      sample data in `BudgetContext` the same every time: its dates and password hashes change on every start.
- [ ] Add an image workflow, so it can be hosted again. The old demo is gone.
- [ ] Try the Akahu connection with a real bank. It's only been tested with a simulated one. The steps are in the
      monorepo's `LIAM-TODO.md`.
- [ ] Let people change the category of a transaction from a connected bank. That means storing the choice, but not
      the transaction.
- [ ] Show more than one account from a connected bank, without counting transfers between them as income and spending.
- [ ] Add a way to delete an account. The privacy page says there isn't one yet.

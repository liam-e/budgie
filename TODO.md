# To do

- [ ] Use migrations outside development, so that the tables of an existing database can change. First make the
      sample data in `BudgetContext` the same every time: its dates and password hashes change on every start.
- [ ] Leave the sample users out of a real database. `BudgetContext` adds them, with known passwords, everywhere.
- [ ] Add Dockerfiles and an image workflow, so it can be hosted again. The old demo is gone.
- [ ] Let more than one person connect Up: `IntegrationKeys` has a unique index on the source alone, not on the
      user and the source.
- [ ] Add a way to delete an account. The privacy page says there isn't one yet.
- [ ] Decide whether a transfer's category can change. `Test_PutTransaction_Invalid_TransferCategoryChange` expects
      that it can't, but the API has no such rule, so the test fails.

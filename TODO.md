# To do

- [ ] `InitializeDatabase` in `Budgie.API/Program.cs` deletes and reseeds the database on every start,
      in production too. Limit that to development and tests, and use migrations otherwise.
- [ ] Add Dockerfiles and an image workflow, so it can be hosted again. The old demo is gone.
- [ ] Point the proxy in `Client/vite.config.js` at the local API instead of liamensbey.com.

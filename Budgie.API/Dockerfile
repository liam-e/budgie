FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY Budgie.API.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
COPY Data/SeedData Data/SeedData
USER app
EXPOSE 8080
ENTRYPOINT ["dotnet", "Budgie.API.dll"]

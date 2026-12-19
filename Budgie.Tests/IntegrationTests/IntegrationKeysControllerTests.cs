namespace Budgie.Tests.IntegrationTests;

[Collection("Test collection")]
public class IntegrationKeysControllerTests(BudgieAPIFactory factory) : IClassFixture<BudgieAPIFactory>
{
    private async Task<HttpClient> LogIn(string email, string password)
    {
        var client = factory.CreateClient();
        var response = await client.PostAsync("/api/Auth/login", Json(new { Email = email, Password = password }));
        response.EnsureSuccessStatusCode();
        client.DefaultRequestHeaders.Add("Cookie", string.Join("; ", response.Headers.GetValues("Set-Cookie")));
        return client;
    }

    private static StringContent Json(object body) =>
        new(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

    [Fact]
    public async Task Test_TwoUsers_CanConnectTheSameSource()
    {
        var first = await LogIn("user@example.com", "password1");
        var second = await LogIn("user2@example.com", "password2");

        foreach (var (client, key) in new[] { (first, "app_token_1 user_token_1"), (second, "app_token_2 user_token_2") })
        {
            var response = await client.PostAsync("/api/IntegrationKeys",
                Json(new { Source = "Akahu", Key = key, AccountIds = new[] { "acc_1" } }));
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        // Each gets their own key back
        Assert.Contains("user_token_1", await first.GetStringAsync("/api/IntegrationKeys?source=Akahu"));
        Assert.Contains("user_token_2", await second.GetStringAsync("/api/IntegrationKeys?source=Akahu"));

        foreach (var client in new[] { first, second })
        {
            (await client.DeleteAsync("/api/IntegrationKeys?source=Akahu")).EnsureSuccessStatusCode();
        }
    }

    [Fact]
    public async Task Test_UnknownSource_IsRefused()
    {
        var client = await LogIn("user@example.com", "password1");
        var response = await client.PostAsync("/api/IntegrationKeys",
            Json(new { Source = "Other", Key = "key", AccountIds = new[] { "1" } }));
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Test_AccountsAndCategories_CanBeChosen_AndGoWithTheKey()
    {
        var client = await LogIn("user@example.com", "password1");
        var other = await LogIn("user2@example.com", "password2");
        var choice = Json(new { Source = "Akahu", TransactionId = "trans_1", CategoryId = "groceries" });
        Assert.Equal(HttpStatusCode.NotFound, (await client.PutAsync("/api/BankCategories", choice)).StatusCode);

        var none = Json(new { Source = "Akahu", Key = "a b", AccountIds = Array.Empty<string>() });
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PostAsync("/api/IntegrationKeys", none)).StatusCode);
        var key = Json(new { Source = "Akahu", Key = "a b", AccountIds = new[] { "acc_1" } });
        (await client.PostAsync("/api/IntegrationKeys", key)).EnsureSuccessStatusCode();

        var accounts = Json(new { Source = "Akahu", AccountIds = new[] { "acc_1", "acc_2" } });
        (await client.PutAsync("/api/IntegrationKeys", accounts)).EnsureSuccessStatusCode();
        Assert.Contains("""["acc_1","acc_2"]""", await client.GetStringAsync("/api/IntegrationKeys?source=Akahu"));

        foreach (var category in new[] { "groceries", "fuel" })
        {
            var body = Json(new { Source = "Akahu", TransactionId = "trans_1", CategoryId = category });
            (await client.PutAsync("/api/BankCategories", body)).EnsureSuccessStatusCode();
        }
        Assert.Equal("""{"trans_1":"fuel"}""", await client.GetStringAsync("/api/BankCategories?source=Akahu"));
        Assert.Equal("{}", await other.GetStringAsync("/api/BankCategories?source=Akahu"));

        var unknown = Json(new { Source = "Akahu", TransactionId = "trans_1", CategoryId = "nothing-like-it" });
        Assert.Equal(HttpStatusCode.BadRequest, (await client.PutAsync("/api/BankCategories", unknown)).StatusCode);

        (await client.DeleteAsync("/api/IntegrationKeys?source=Akahu")).EnsureSuccessStatusCode();
        Assert.Equal("{}", await client.GetStringAsync("/api/BankCategories?source=Akahu"));
    }
}

// Pexo: delete the owner's account and the whole company from the web
// (the out-of-app deletion path Google Play requires).
//
// Only the public project URL and publishable key are here; they are the
// same values the app ships with. Every check that matters (valid session,
// correct password, owner role) is done again on the server by the
// delete-organization Edge Function, which holds the only key that can
// delete anything.
(function () {
  "use strict";

  var SUPABASE_URL = "https://oxkeibpejtxcqptudtvt.supabase.co";
  var SUPABASE_PUBLISHABLE_KEY = "sb_publishable_N5ztawLaREJDMVZHpnRx2A_G6vxiLYf";

  var $ = function (id) { return document.getElementById(id); };
  var loginForm = $("login");
  var confirmForm = $("confirm");
  var statusEl = $("status");
  var password = "";

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.className = isError ? "error" : "";
  }

  if (!window.supabase || !window.supabase.createClient) {
    setStatus("Sayfa yüklenemedi, lütfen yenileyin. / The page could not load, please reload.", true);
    return;
  }

  var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });

  function reset(message, isError) {
    password = "";
    $("password").value = "";
    $("understood").checked = false;
    $("delete-button").disabled = true;
    confirmForm.hidden = true;
    loginForm.hidden = false;
    setStatus(message || "", isError);
    client.auth.signOut({ scope: "local" }).catch(function () {});
  }

  loginForm.hidden = false;

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var button = $("login-button");
    button.disabled = true;
    setStatus("Giriş yapılıyor… / Signing in…");
    try {
      var email = $("email").value.trim();
      password = $("password").value;
      var signIn = await client.auth.signInWithPassword({ email: email, password: password });
      if (signIn.error || !signIn.data.user) {
        reset("E-posta ya da şifre yanlış. / Wrong e-mail or password.", true);
        return;
      }

      var member = await client
        .from("organization_members")
        .select("organization_id, role")
        .eq("user_id", signIn.data.user.id)
        .eq("is_active", true)
        .maybeSingle();
      if (member.error) {
        reset("Hesap bilgisi okunamadı, tekrar deneyin. / Could not read the account, try again.", true);
        return;
      }
      if (!member.data) {
        reset("Bu hesaba bağlı bir firma bulunamadı. / No company is linked to this account.", true);
        return;
      }
      if (member.data.role !== "owner") {
        reset("Bu işlemi sadece firma sahibi yapabilir. Personel hesabınızın silinmesi için firma sahibine başvurun. / Only the company owner can do this. Ask your company owner to delete your staff account.", true);
        return;
      }

      var org = await client
        .from("organizations")
        .select("name")
        .eq("id", member.data.organization_id)
        .maybeSingle();
      $("org-name").textContent = (org.data && org.data.name) || "-";

      loginForm.hidden = true;
      confirmForm.hidden = false;
      setStatus("");
    } catch (e) {
      reset("Bağlantı hatası, tekrar deneyin. / Connection error, try again.", true);
    } finally {
      button.disabled = false;
    }
  });

  $("understood").addEventListener("change", function () {
    $("delete-button").disabled = !this.checked;
  });

  $("cancel-button").addEventListener("click", function () {
    reset("Vazgeçildi, hiçbir şey silinmedi. / Cancelled, nothing was deleted.");
  });

  confirmForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!$("understood").checked) return;
    var button = $("delete-button");
    button.disabled = true;
    $("cancel-button").disabled = true;
    setStatus("Siliniyor… / Deleting…");
    try {
      var result = await client.functions.invoke("delete-organization", {
        body: { password: password, confirm: true }
      });
      if (result.error) {
        var message = "Silinemedi, tekrar deneyin. / Could not delete, try again.";
        try {
          var body = await result.error.context.json();
          if (body && body.message) message = body.message;
        } catch (ignored) {}
        setStatus(message, true);
        button.disabled = false;
        return;
      }
      password = "";
      $("password").value = "";
      confirmForm.hidden = true;
      setStatus("Hesabınız ve firmanızın tüm verileri kalıcı olarak silindi. / Your account and all company data have been permanently deleted.");
      client.auth.signOut({ scope: "local" }).catch(function () {});
    } catch (e) {
      setStatus("Bağlantı hatası, tekrar deneyin. / Connection error, try again.", true);
      button.disabled = false;
    } finally {
      $("cancel-button").disabled = false;
    }
  });
})();

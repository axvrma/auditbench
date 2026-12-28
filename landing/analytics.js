(() => {
  const id = document.currentScript.dataset.id;
  if (!id || location.origin !== "https://auditbench.axvrma.com" || location.pathname !== "/") return;
  window.dataLayer ??= [];
  window.gtag ??= function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: false });
  window.gtag("event", "page_view", {
    send_to: id, page_location: location.origin + "/", page_title: document.title,
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(script);
})();

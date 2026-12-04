// Counts page visits for the CRM's "Website visits" page. Sends only the page path and the site the visitor came from.
(function () {
  try {
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    var body = JSON.stringify({ path: location.pathname, ref: ref });
    var url = "https://crm.completehomerefresh.com/api/public/pv";
    if (navigator.sendBeacon) navigator.sendBeacon(url, body);
    else fetch(url, { method: "POST", body: body, keepalive: true, mode: "no-cors" });
  } catch (e) {}
})();

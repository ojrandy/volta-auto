import Script from "next/script";

// Public widget key (it ships to every visitor's browser by design).
const KEY = "36d5354a4f0fe892b89045924eb15cbcb18130ba";

/** Smartsupp live chat. Loads after the page is idle so it never blocks first paint. */
export function Smartsupp() {
  return (
    <Script id="smartsupp-chat" strategy="lazyOnload">
      {`var _smartsupp = _smartsupp || {};
_smartsupp.key = '${KEY}';
window.smartsupp||(function(d) {
  var s,c,o=smartsupp=function(){ o._.push(arguments)};o._=[];
  s=d.getElementsByTagName('script')[0];c=d.createElement('script');
  c.type='text/javascript';c.charset='utf-8';c.async=true;
  c.src='https://www.smartsuppchat.com/loader.js?';s.parentNode.insertBefore(c,s);
})(document);`}
    </Script>
  );
}

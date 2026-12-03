// Estimate forms on the website post here. BotID checks the visitor is a real person,
// then the request is passed to the CRM, which saves it and texts and emails Nachelle.
// This project's Vercel identity token (OIDC) tells the CRM the request came through this check;
// there is no password to store.
import { checkBotId } from 'botid/server';
import { getVercelOidcToken } from '@vercel/oidc';

const CRM_FORM = 'https://crm.completehomerefresh.com/api/public/website-form';
const ERROR_PAGE = 'https://www.completehomerefresh.com/contact?form=error';

export async function POST(request) {
  const headers = Object.fromEntries(request.headers);
  let botid = 'error';
  try {
    const result = await checkBotId({ advancedOptions: { headers } });
    botid = result.isBot ? 'bot' : 'human';
  } catch (err) {
    console.error('BotID check failed', err);
  }

  let destination = ERROR_PAGE;
  try {
    const body = await request.formData();
    let identity = request.headers.get('x-vercel-oidc-token') ?? '';
    if (!identity) {
      try { identity = await getVercelOidcToken(); } catch (err) { console.error('No Vercel identity token', err); }
    }
    const res = await fetch(CRM_FORM, {
      method: 'POST',
      body,
      redirect: 'manual',
      headers: {
        'x-website-identity': identity,
        'x-botid': botid,
        'x-visitor-ip': (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(),
        'x-visitor-country': request.headers.get('x-vercel-ip-country') ?? '',
        'x-visitor-agent': request.headers.get('user-agent') ?? '',
      },
    });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) destination = location;
    else console.error('CRM did not accept the form', res.status);
  } catch (err) {
    console.error('Could not reach the CRM', err);
  }

  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  return wantsJson ? Response.json({ redirect: destination }) : Response.redirect(destination, 303);
}

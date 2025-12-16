
export function POST({ cookies }) {
  cookies.set('session', '', {
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 0 
  });

return new Response(JSON.stringify({ message: 'Redirection' }), {
			status: 200
		});
}
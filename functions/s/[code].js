// Serve the application at the short URL, keeping relative assets rooted at /.
export async function onRequestGet({request,env,params}){
 if(typeof params.code!=='string'||!/^[A-Za-z0-9_-]{8}$/.test(params.code))return new Response('Link inválido.',{status:404});
 const response=await env.ASSETS.fetch(new Request(new URL('/',request.url),{method:'GET',headers:request.headers}));
 if(!response.ok)return response;
 const headers=new Headers(response.headers);headers.set('Cache-Control','no-store');headers.set('Referrer-Policy','no-referrer');
 const html=new Response(response.body,{status:response.status,headers});
 return new HTMLRewriter().on('head',{element(element){element.prepend('<base href="/">',{html:true});}}).transform(html);
}

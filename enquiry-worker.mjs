const ORIGINS=new Set(["https://microsystems.services","https://www.microsystems.services","https://microsystemsservices.github.io"]);
const SERVICES=new Set(["General enquiry","Technical troubleshooting","Software installation & configuration","Computer maintenance","Network & security assistance","Remote technical support","Existing order or billing enquiry"]);
const EMAIL_RE=/^[^\s@<>\x00-\x1f\x7f]+@[^\s@<>\x00-\x1f\x7f]+\.[^\s@<>\x00-\x1f\x7f]+$/;
const RESPONSE_HEADERS={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Vary":"Origin"};
function response(origin,data,status=200){
  const headers={...RESPONSE_HEADERS};
  if(ORIGINS.has(origin))headers["Access-Control-Allow-Origin"]=origin;
  return Response.json(data,{status,headers});
}
export default {
  async fetch(request,env){
    const url=new URL(request.url),origin=request.headers.get("Origin")||"";
    if(request.method==="GET"&&url.pathname==="/health")return response(origin,{ok:true,service:"micro-systems-enquiries",ready:!!env.EMAIL&&!!env.ENQUIRY_LIMIT});
    if(url.pathname!=="/enquiry")return response(origin,{ok:false,error:"Not found"},404);
    if(!ORIGINS.has(origin))return response(origin,{ok:false,error:"Origin not allowed"},403);
    if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...RESPONSE_HEADERS,"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600"}});
    if(request.method!=="POST")return response(origin,{ok:false,error:"Method not allowed"},405);
    if(!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||""))return response(origin,{ok:false,error:"Invalid content type"},415);
    if(Number(request.headers.get("Content-Length")||0)>16000)return response(origin,{ok:false,error:"Request too large"},413);
    if(!env.EMAIL||!env.ENQUIRY_LIMIT)return response(origin,{ok:false,error:"Enquiry service unavailable"},503);
    const ip=request.headers.get("CF-Connecting-IP");
    if(!ip)return response(origin,{ok:false,error:"Request unavailable"},400);
    try{
      const allowed=await env.ENQUIRY_LIMIT.limit({key:ip});
      if(!allowed.success)return response(origin,{ok:false,error:"Please try later"},429);
      const raw=await request.text();
      if(new TextEncoder().encode(raw).length>16000)return response(origin,{ok:false,error:"Request too large"},413);
      let body;try{body=JSON.parse(raw)}catch{return response(origin,{ok:false,error:"Invalid request"},400)}
      if(!body||typeof body!=="object"||Array.isArray(body))return response(origin,{ok:false,error:"Invalid request"},400);
      const read=k=>typeof body[k]==="string"?body[k].trim():"";
      const name=read("name"),email=read("email"),service=read("service"),message=read("message");
      if(read("website"))return response(origin,{ok:false,error:"Invalid request"},400);
      if(name.length>80||/[\r\n\x00-\x1f]/.test(name)||email.length>254||!EMAIL_RE.test(email)||!SERVICES.has(service)||!message||message.length>2000)return response(origin,{ok:false,error:"Check your enquiry details"},400);
      const receipt=await env.EMAIL.send({
        from:{email:"website@enquiries.microsystems.services",name:"Micro Systems Services"},
        to:"paul.bilal3@yahoo.com",
        replyTo:email,
        subject:"New website enquiry — Micro Systems Services",
        text:["New customer enquiry","Service: "+service,"Name: "+(name||"Not provided"),"Reply email: "+email,"","Message:",message].join("\n")
      });
      if(!receipt||!receipt.messageId)return response(origin,{ok:false,error:"Delivery could not be confirmed"},502);
      return response(origin,{ok:true});
    }catch(error){console.error("Enquiry request failed");return response(origin,{ok:false,error:"Enquiry service unavailable"},503)}
  }
};

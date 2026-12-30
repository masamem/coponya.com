import { useState } from "react";
export function StoreLogo({initial,tone="olive",logoUrl,className="",href,label}: {initial:string;tone?:string;logoUrl?:string;className?:string;/** Makes the logo a link to the store itself, in a new tab. */href?:string;label?:string}) {
  const [failedUrl,setFailedUrl]=useState("");
  const classes=`store-logo store-logo--${tone} ${className}`;
  const mark=logoUrl&&failedUrl!==logoUrl?<img src={logoUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailedUrl(logoUrl)}/>:initial;
  if(href)return <a className={classes} href={href} target="_blank" rel="nofollow sponsored noopener noreferrer" aria-label={label}>{mark}</a>;
  return <span className={classes} aria-hidden="true">{mark}</span>;
}

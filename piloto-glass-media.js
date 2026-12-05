(()=>{
 const image=document.getElementById('alma-motion-logo');if(!image)return;
 // The asset loops every 10 seconds, holding the complete logo between reveals.
 const preference=matchMedia('(prefers-reduced-motion: reduce)');let visible=false;
 function render(){const next=visible&&!preference.matches?image.dataset.animation:image.dataset.still;if(image.getAttribute('src')!==next)image.src=next;}
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;render();},{threshold:.15}).observe(image);
 preference.addEventListener('change',render);render();
})();

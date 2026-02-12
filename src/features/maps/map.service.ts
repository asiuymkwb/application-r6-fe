import myEnv from "@/lib/env";

export const getMapImage = (name?: string | null, img?: string | null) => {
  if (img && img.trim().length > 0) {
    if (img.startsWith("/")) {
      return `${myEnv.backendUrl}${img}`;
    }
    return `${myEnv.backendUrl}/${img}`;
  }

  const safeName = (name ?? "").trim();
  if (safeName.length === 0) {
    return "/R6.png";
  }

  const hasExt = /\.(png|jpg|jpeg|webp|avif)$/i.test(safeName);
  const fileName = hasExt ? safeName : `${safeName}.avif`;
  return `${myEnv.backendUrl}/maps/${fileName}`;
};

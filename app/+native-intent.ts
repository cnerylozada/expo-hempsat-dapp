// thirdweb returns from Google to "hempsat://", which opens app/index.tsx
export const redirectSystemPath = ({ path }: { path: string }) =>
  path.includes("authResult=") ? "/login" : path;

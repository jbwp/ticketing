import axios from "axios";

export const buildClient = ({req}: {req: Request}) => {
  if (typeof window === "undefined") {
    console.log("server side");
    // console.log("headers:", Object.fromEntries((req as unknown as Headers).entries()));


  

    return axios.create({
      baseURL: "http://ingress-nginx-controller.ingress-nginx.svc.cluster.local",
      headers: Object.fromEntries((req as unknown as Headers).entries()),
    
    });
  } else {
    console.log("client side");
    return axios.create({
      baseURL: "/",
    });
  }
};


// type FetchClient = {
//   get<T>(path: string): Promise<{ data: T }>;
// };

// export const buildClient = ({ req }: { req: Request }): FetchClient => {
//   const serverSide = typeof window === "undefined";
//   const baseURL = serverSide
//     ? "http://ingress-nginx-controller.ingress-nginx.svc.cluster.local"
//     : "";
//   const headers = serverSide
//     ? Object.fromEntries((req as unknown as Headers).entries())
//     : undefined;

//   console.log(serverSide ? "server side" : "client side");
//   if (serverSide) {
//     console.log("headers:", headers);
//   }

//   return {
//     async get<T>(path: string) {
//       const response = await fetch(`${baseURL}${path}`, { headers });
//       if (!response.ok) {
//         throw new Error(`Request failed: ${response.status}`);
//       }
//       return { data: (await response.json()) as T };
//     },
//   };
// };

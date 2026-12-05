import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { SkeletonBlock } from "@/components/ui";
import { AnswerStep } from "@/features/diagnosis/AnswerStep";
import { ContextStep } from "@/features/diagnosis/ContextStep";
import { CropStep } from "@/features/diagnosis/CropStep";
import { RequireFlow } from "@/features/diagnosis/RequireFlow";
import Landing from "@/features/landing/Landing";
import { Layout } from "./Layout";
import { Root } from "./Root";

// The style guide exists only in development: the condition is false in a production build, so Vite leaves the page
// (and its code) out of dist.
const Styleguide = import.meta.env.DEV ? lazy(() => import("@/pages/Styleguide")) : null;
// pages outside the flow: loaded only when opened (performance budget of the first screen)
const History = lazy(() => import("@/pages/History"));
const About = lazy(() => import("@/pages/About"));
const AdminTest = lazy(() => import("@/pages/AdminTest"));
const Credits = lazy(() => import("@/pages/Credits"));
const lazyPage = (el: JSX.Element) => <Suspense fallback={<SkeletonBlock lines={6} />}>{el}</Suspense>;

// the farmer flow, one address per step: the phone's back button goes to the previous step. Step 1 (the photo) is
// the scan section of the home page (/#scan), which has its own header and footer.
const children: RouteObject[] = [
  {
    path: "culture",
    element: (
      <RequireFlow need="photo">
        <CropStep />
      </RequireFlow>
    ),
  },
  {
    path: "precisions",
    element: (
      <RequireFlow need="crop">
        <ContextStep />
      </RequireFlow>
    ),
  },
  {
    path: "reponse",
    element: (
      <RequireFlow need="crop">
        <AnswerStep />
      </RequireFlow>
    ),
  },
];
children.push(
  { path: "historique", element: lazyPage(<History />) },
  { path: "a-propos", element: lazyPage(<About />) },
  { path: "admin/test", element: lazyPage(<AdminTest />) },
  { path: "credits", element: lazyPage(<Credits />) },
);
if (Styleguide) {
  children.push({
    path: "styleguide",
    element: (
      <Suspense fallback={<SkeletonBlock lines={6} />}>
        <Styleguide />
      </Suspense>
    ),
  });
}

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <Root />,
    children: [
      { index: true, element: <Landing /> },
      { element: <Layout />, children },
    ],
  },
];

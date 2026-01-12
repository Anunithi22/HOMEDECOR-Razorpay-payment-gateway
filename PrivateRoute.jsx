import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { Outlet, Navigate } from "react-router-dom";

const PrivateRoute = () => {
  return (
    <>
      <SignedIn>
        <Outlet />
      </SignedIn>

      <SignedOut>
        <Navigate to="/login" replace />
      </SignedOut>
    </>
  );
};

export default PrivateRoute;

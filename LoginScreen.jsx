import { SignIn } from "@clerk/clerk-react";

const LoginScreen = () => {
  return (
    <div style={{ marginTop: "40px", display: "flex", justifyContent: "center" }}>
      <SignIn redirectUrl="/" />
    </div>
  );
};

export default LoginScreen;

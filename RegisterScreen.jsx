import { SignUp } from "@clerk/clerk-react";

const RegisterScreen = () => {
  return (
    <div style={{ marginTop: "40px", display: "flex", justifyContent: "center" }}>
      <SignUp redirectUrl="/" />
    </div>
  );
};

export default RegisterScreen;

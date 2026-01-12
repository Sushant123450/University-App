import React from "react";

const VerifyPage = () => {
  return (
    <div>
      <h1>Verification Page</h1>
      <p>Please verify your email address to continue.</p>
      <button onClick={() => alert("Verification link sent!")}>
        Send Verification Email
      </button>
    </div>
  );
};

export default VerifyPage;
    
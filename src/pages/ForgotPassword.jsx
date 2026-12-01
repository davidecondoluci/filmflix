import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IoMailOpenOutline } from "react-icons/io5";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/firebaseClient";
import {
  AuthCard,
  Field,
  FormError,
  SubmitButton,
} from "../components/AuthCard";

const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const backToLogin = (
    <Link to="/login" className="font-semibold text-purple hover:underline">
      Back to log in
    </Link>
  );

  if (sent) {
    return (
      <AuthCard title="Check your inbox" footer={backToLogin}>
        <div className="flex flex-col items-center gap-4 text-center">
          <IoMailOpenOutline className="text-5xl text-purple" />
          <p className="text-gray">
            If an account exists for{" "}
            <span className="font-medium text-black">{email}</span>, you will
            receive a link to reset your password.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="We'll email you a link to choose a new one"
      footer={backToLogin}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormError>{error}</FormError>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />
        <SubmitButton loading={loading}>Send reset link</SubmitButton>
      </form>
    </AuthCard>
  );
};

export default ForgotPassword;

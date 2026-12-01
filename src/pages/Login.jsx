import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { getErrorMessage } from "../utils/firebaseClient";
import {
  AuthCard,
  Field,
  FormError,
  SubmitButton,
} from "../components/AuthCard";

const Login = () => {
  const { login } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user } = await login(email, password);
      toast.success(`Welcome back${user.displayName ? `, ${user.displayName}` : ""}!`);
      // il redirect è gestito da <GuestRoute>
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to access your wishlist"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            state={location.state}
            className="font-semibold text-purple hover:underline"
          >
            Sign up
          </Link>
        </>
      }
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
        <div>
          <Field
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="mt-2 text-right">
            <Link
              to="/forgot-password"
              state={{ email }}
              className="text-sm text-gray hover:text-purple hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>
        <SubmitButton loading={loading}>Log in</SubmitButton>
      </form>
    </AuthCard>
  );
};

export default Login;

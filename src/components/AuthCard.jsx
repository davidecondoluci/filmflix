import PropTypes from "prop-types";
import { useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import Logo from "./Logo";
import Spinner from "./Spinner";

export const AuthCard = ({ title, subtitle, children, footer }) => (
  <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-lightgray/30 px-4 py-12">
    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-black/5 sm:p-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-6 block w-40 [&_svg]:h-auto [&_svg]:w-full">
          <Logo />
        </span>
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-gray">{subtitle}</p>}
      </div>
      {children}
      {footer && (
        <div className="mt-8 text-center text-sm text-gray">{footer}</div>
      )}
    </div>
  </div>
);

AuthCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
  footer: PropTypes.node,
};

const inputClass =
  "block w-full rounded-lg border border-lightgray bg-white px-4 py-3 text-black placeholder:text-gray/70 transition focus:border-purple focus:ring-2 focus:ring-purple/20 focus:outline-none";

export const Field = ({ label, id, type = "text", hint, ...props }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={isPassword && visible ? "text" : type}
          className={`${inputClass} ${isPassword ? "pr-12" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-xl text-gray transition hover:text-black"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <IoEyeOffOutline /> : <IoEyeOutline />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-gray">{hint}</p>}
    </div>
  );
};

Field.propTypes = {
  label: PropTypes.string.isRequired,
  id: PropTypes.string.isRequired,
  type: PropTypes.string,
  hint: PropTypes.string,
};

export const FormError = ({ children }) =>
  children ? (
    <p
      role="alert"
      className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200"
    >
      {children}
    </p>
  ) : null;

FormError.propTypes = { children: PropTypes.node };

export const SubmitButton = ({ loading, children }) => (
  <button
    type="submit"
    disabled={loading}
    className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple py-3 font-semibold text-white transition hover:bg-purple/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
  >
    {loading && <Spinner className="h-5 w-5 border-white/40 border-t-white" />}
    {children}
  </button>
);

SubmitButton.propTypes = {
  loading: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

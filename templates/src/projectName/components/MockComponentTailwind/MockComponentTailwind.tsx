import "./tailwind.css";

const MockComponentTailwind = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 px-4 py-12 bg-[#f7f9fc] font-[Helvetica_Neue,Arial,sans-serif]">
      <h1 className="m-0 text-[2.5rem] font-bold text-[#6abcf5] text-center">
        Welcome to {{projectName}} using Tailwind CSS
      </h1>
      <div className="flex flex-wrap justify-center gap-6 w-full max-w-[960px]">
        <div className="flex-[1_1_260px] max-w-[320px] bg-white border border-[#e6e8ec] rounded-xl p-6 shadow-[0_12px_30px_rgba(17,24,39,0.08)] transition-all duration-[160ms] ease-in-out hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,24,39,0.12)]">
          <h2 className="m-0 mb-3 text-xl font-semibold text-[#1f2933]">
            Card One
          </h2>
          <p className="m-0 text-[0.98rem] leading-[1.5] text-[#495057]">
            Use this space to describe the first feature or call-to-action.
          </p>
        </div>
        <div className="flex-[1_1_260px] max-w-[320px] bg-white border border-[#e6e8ec] rounded-xl p-6 shadow-[0_12px_30px_rgba(17,24,39,0.08)] transition-all duration-[160ms] ease-in-out hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(17,24,39,0.12)]">
          <h2 className="m-0 mb-3 text-xl font-semibold text-[#1f2933]">
            Card Two
          </h2>
          <p className="m-0 text-[0.98rem] leading-[1.5] text-[#495057]">
            Use this space to describe the second feature or call-to-action.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MockComponentTailwind;

import MockComponentCSS from "@/{{projectName}}/components/MockComponentCSS/MockComponentCSS";
import MockComponentStyled from "@/{{projectName}}/components/MockComponentStyled/MockComponentStyled";
import MockComponentSCSS from "@/{{projectName}}/components/MockComponentSCSS/MockComponentSCSS";
import MockComponentTailwind from "@/{{projectName}}/components/MockComponentTailwind/MockComponentTailwind";

const Index = () => {
  return (
    <>
      {/* Example: CSS-in-CSS approach */}
      <MockComponentCSS />

      {/* Example: CSS-in-JS approach with styled-components */}
      <MockComponentStyled />

      {/* Example: Sass/SCSS approach */}
      <MockComponentSCSS />

      {/* Example: Tailwind CSS approach */}
      <MockComponentTailwind />
    </>
  );
};

export default Index;

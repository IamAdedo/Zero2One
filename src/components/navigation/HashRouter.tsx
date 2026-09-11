import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export interface HashLocation {
  hash: string;
  path: string;
  section: "tracks" | "lessons" | "drills" | "home";
  params: Record<string, string>;
  queryString: string;
}

interface HashRouterContextType {
  location: HashLocation;
  navigate: (to: string) => void;
  isActive: (path: string, exact?: boolean) => boolean;
}

const HashRouterContext = createContext<HashRouterContextType | null>(null);

function parseHash(rawHash: string): HashLocation {
  const cleanHash = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
  const [pathPart, queryPart] = cleanHash.split("?");
  const path = pathPart ? (pathPart.startsWith("/") ? pathPart : `/${pathPart}`) : "/";

  // Determine active section
  let section: HashLocation["section"] = "tracks";
  if (path.startsWith("/lessons")) {
    section = "lessons";
  } else if (path.startsWith("/drills")) {
    section = "drills";
  } else if (path.startsWith("/tracks")) {
    section = "tracks";
  } else if (path === "/" || path === "") {
    section = "home";
  }

  // Parse path parameters like /tracks/:trackSlug, /lessons/:lessonId, /drills/:drillId
  const segments = path.split("/").filter(Boolean);
  const params: Record<string, string> = {};
  if (segments[0] === "tracks" && segments[1]) {
    params.trackSlug = segments[1];
  } else if (segments[0] === "lessons" && segments[1]) {
    params.lessonId = segments[1];
  } else if (segments[0] === "drills" && segments[1]) {
    params.drillId = segments[1];
  }

  return {
    hash: cleanHash,
    path,
    section,
    params,
    queryString: queryPart || "",
  };
}

export function HashRouter({
  children,
  defaultPath = "/tracks",
}: {
  children: ReactNode;
  defaultPath?: string;
}) {
  const [location, setLocation] = useState<HashLocation>(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      return parseHash(window.location.hash);
    }
    return parseHash(defaultPath);
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleHashChange = () => {
      setLocation(parseHash(window.location.hash || defaultPath));
    };

    // Initialize with current hash if set
    if (window.location.hash) {
      setLocation(parseHash(window.location.hash));
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [defaultPath]);

  const navigate = useCallback((to: string) => {
    if (typeof window === "undefined") return;
    const cleanTo = to.startsWith("#") ? to.slice(1) : to;
    const formatted = cleanTo.startsWith("/") ? cleanTo : `/${cleanTo}`;
    window.location.hash = formatted;
    setLocation(parseHash(formatted));
  }, []);

  const isActive = useCallback(
    (targetPath: string, exact: boolean = false) => {
      const cleanTarget = targetPath.startsWith("#") ? targetPath.slice(1) : targetPath;
      const normalizedTarget = cleanTarget.startsWith("/") ? cleanTarget : `/${cleanTarget}`;

      if (exact) {
        return location.path === normalizedTarget;
      }
      return location.path.startsWith(normalizedTarget);
    },
    [location.path],
  );

  return (
    <HashRouterContext.Provider value={{ location, navigate, isActive }}>
      {children}
    </HashRouterContext.Provider>
  );
}

export function useHashRouter(): HashRouterContextType {
  const context = useContext(HashRouterContext);
  if (!context) {
    // Return safe fallback for components rendered outside provider
    return {
      location: {
        hash: "tracks",
        path: "/tracks",
        section: "tracks",
        params: {},
        queryString: "",
      },
      navigate: (to: string) => {
        if (typeof window !== "undefined") {
          window.location.hash = to.startsWith("#") ? to.slice(1) : to;
        }
      },
      isActive: () => false,
    };
  }
  return context;
}

export function HashLink({
  to,
  children,
  className = "",
  activeClassName = "",
  exact = false,
  onClick,
  id,
  title,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  activeClassName?: string;
  exact?: boolean;
  onClick?: () => void;
  id?: string;
  title?: string;
}) {
  const { navigate, isActive } = useHashRouter();
  const active = isActive(to, exact);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(to);
    if (onClick) onClick();
  };

  const cleanTo = to.startsWith("#") ? to.slice(1) : to;
  const hashHref = `#${cleanTo.startsWith("/") ? cleanTo : `/${cleanTo}`}`;

  return (
    <a
      href={hashHref}
      id={id}
      title={title}
      onClick={handleClick}
      className={`${className} ${active ? activeClassName : ""}`}
      data-active={active ? "true" : "false"}
    >
      {children}
    </a>
  );
}

export function HashRoute({
  path,
  exact = false,
  children,
}: {
  path: string;
  exact?: boolean;
  children: ReactNode;
}) {
  const { isActive } = useHashRouter();
  if (!isActive(path, exact)) return null;
  return <>{children}</>;
}

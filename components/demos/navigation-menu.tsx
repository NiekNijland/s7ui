"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkDescription,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

const GUIDES = [
  { title: "Getting Started", description: "Install the theme, then add your first window." },
  { title: "Windows", description: "Title bars, close boxes and moving windows with the keyboard." },
  { title: "Menus", description: "Menu bars, pop-up menus and keyboard equivalents." },
]

export default function NavigationMenuDemo() {
  return (
    <div className="min-h-48">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 flex list-none flex-col p-0">
                {GUIDES.map((guide) => (
                  <li key={guide.title}>
                    <NavigationMenuLink href="#">
                      {guide.title}
                      <NavigationMenuLinkDescription>{guide.description}</NavigationMenuLinkDescription>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Components</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 flex list-none flex-col p-0">
                <li>
                  <NavigationMenuLink href="#" active>
                    Buttons
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#">Check Boxes</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#">Dialogs</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#">Scroll Bars</NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
              About
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}

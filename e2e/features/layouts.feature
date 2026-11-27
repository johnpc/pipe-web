@layouts
Feature: One app, every screen size
  Phone gets a tab bar and a mini player; desktop gets a sidebar and a
  persistent Now Playing column.

  Scenario: Desktop shows the sidebar and the Now Playing column
    Given a video is playing
    Then the layout is "desktop"
    And the now playing title is "Guess What Age Punched You"

  @phone
  Scenario: Phone shows the tab bar and the mini player, and expands it
    Given a video is playing
    Then the layout is "phone"
    And the mini player shows "Guess What Age Punched You"
    When I open the player
    Then the full player is open
    When I press "Escape"
    Then the mini player shows "Guess What Age Punched You"

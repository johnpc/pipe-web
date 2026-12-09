@youtube-urls
Feature: YouTube's own addresses
  Swap youtube.com (or youtu.be) for this host and the link keeps working: watch,
  shorts, channels by handle or name, playlists, search results, the feed pages.

  Scenario: A youtu.be-style bare id opens the watch page and plays
    Given pipe is set up with the fixture instance
    When I open "/gar4U3n-ILY"
    Then the address is "/watch?v=gar4U3n-ILY"
    And the video starts playing
    And the player title is "Guess What Age Punched You"

  Scenario: Shorts, embed and the old /watch/<id> form all land on the watch page
    Given pipe is set up with the fixture instance
    When I open "/shorts/gar4U3n-ILY"
    Then the address is "/watch?v=gar4U3n-ILY"
    When I open "/embed/gar4U3n-ILY?start=5"
    Then the address is "/watch?v=gar4U3n-ILY&t=5"
    When I open "/watch/gar4U3n-ILY"
    Then the address is "/watch?v=gar4U3n-ILY"

  Scenario: A YouTube search results link searches here
    Given pipe is set up with the fixture instance
    When I open "/results?search_query=beast"
    Then the address is "/search?q=beast"
    And I see "Guess What Age Punched You"
    And I see "MrBeast Best Videos"

  Scenario: Playlists by query or by path
    Given pipe is set up with the fixture instance
    When I open "/playlist?list=PLfixture"
    Then I see the "MrBeast Best Videos" screen
    When I open "/playlist/PLfixture"
    Then I see the "MrBeast Best Videos" screen

  Scenario: Channels by id, handle, custom name or user name, with YouTube's tab suffixes
    Given pipe is set up with the fixture instance
    When I open "/@MrBeast"
    Then I see the "MrBeast" screen
    When I open "/c/MrBeast6000/videos"
    Then I see the "MrBeast" screen
    When I open "/user/MrBeast6000"
    Then I see the "MrBeast" screen
    When I open "/channel/UCX6OQ3DkcsbYNE6H8uQQuVA/playlists"
    Then I see the "MrBeast" screen

  Scenario: The feed pages map onto pipe's tabs
    Given pipe is set up with the fixture instance
    When I open "/feed/history"
    Then I see the "Recents" screen
    When I open "/feed/library"
    Then I see the "Saved" screen
    When I open "/feed/channels"
    Then I see the "Following" screen
    When I open "/feed/subscriptions"
    Then I see "Trending"

  Scenario: A path neither app knows says so
    Given pipe is set up with the fixture instance
    When I open "/no-such-page"
    Then I see "There is nothing at /no-such-page"
